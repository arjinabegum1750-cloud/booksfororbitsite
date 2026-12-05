// auto/run.mjs - BooksForOrbit automatic chapter maker.
// Runs on GitHub Actions (.github/workflows/orbit-auto.yml) every 30 minutes, day and night, with nobody watching.
// Each run: finds chapter folders that have page photos but no orbit-chapter.js, and makes them one by one, in order,
// with Gemini, using the same prompt, schema and file format as the "Make Orbit file" button in index.html.
// After every chapter it saves orbit-chapter.js (+ a copy in history/) and auto/progress.json, and pushes,
// so the site's "Auto AI" page and the repo's commit list show the progress.
// Needs Node 20+ and no packages. Secrets: GEMINI_API_KEYS (one or more keys, comma or new line separated) or GEMINI_API_KEY.
// Local test: DRY_RUN=1 (no git commit/push), GEMINI_MOCK=<file with a JSON answer> (no real Gemini call).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const AUTO = path.join(ROOT, 'auto');
const DRY = !!process.env.DRY_RUN;
const MOCK = process.env.GEMINI_MOCK || '';
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IMG = /\.(jpe?g|png|webp)$/i;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const now = () => new Date().toISOString();
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

const DEFAULTS = { paused: false, models: ['gemini-2.5-flash', 'gemini-flash-latest'], reviewPass: true, quietHours: 2, maxMinutesPerRun: 40,
  pauseBetweenChaptersSeconds: 30, maxTriesPerChapter: 3, maxOutputTokens: 32000, folderPattern: '^Chapter-\\d+', extraInstructions: '',
  autoSort: true, sortBatch: 10 };
const AUTHOR = 'BooksForOrbit Auto';   // the workflow commits with this name; its own commits do not count as "new photos"
const settings = () => { try { return { ...DEFAULTS, ...JSON.parse(read('auto/settings.json')) }; } catch (e) { return { ...DEFAULTS }; } };
const KEYS = String(process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '').split(/[\s,]+/).filter(Boolean);
const ORBIT_REPO = 'https://github.com/aminulislamsikandar-lang/orbit-firebase';

/* ---------- progress file ---------- */
const PFILE = path.join(AUTO, 'progress.json');
function loadProgress() {
  let p = {}; try { p = JSON.parse(fs.readFileSync(PFILE, 'utf8')); } catch (e) { /* first run */ }
  return { state: 'idle', message: '', current: null, totals: {}, next: [], waiting: [], recent: [], failed: {}, runs: {}, remake: [], sortUnsure: [], ...p };
}
let lastSaved = '';   // what progress.json last said (without times), so a run that ends the same way as it started still saves its last state
const sig = p => JSON.stringify({ ...p, updatedAt: 0, runs: 0 });
function saveProgress(p) { p.updatedAt = now(); p.recent = (p.recent || []).slice(0, 60); fs.writeFileSync(PFILE, JSON.stringify(p, null, 1) + '\n'); lastSaved = sig(p); }

/* ---------- git: commit + push with retry (the site may push at the same time) ---------- */
function commitPush(files, msg) {
  if (DRY) { log('[dry] commit:', msg); return; }
  git('add', '--', ...files);
  try { git('diff', '--cached', '--quiet'); return; } catch (e) { /* there is something to commit */ }
  git('commit', '-q', '-m', msg);
  for (let i = 0; i < 5; i++) {
    try { git('push', '-q', 'origin', 'HEAD'); return; }
    catch (e) { log('push failed, pulling and trying again'); try { git('pull', '-q', '--rebase', 'origin', process.env.BRANCH || 'main'); } catch (e2) { /* next try */ } }
  }
  throw new Error('Could not push to GitHub after 5 tries');
}

/* ---------- the queue ---------- */
// chapter folder = books/<Boards|Schools>/<name>/<class>/<medium>/<subject>/<chapter>  (same as the site's Dashboard)
function scan(st) {
  const pat = new RegExp(st.folderPattern, 'i'), out = [];
  const walk = (dir, depth) => {
    let list; try { list = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }); } catch (e) { return; }
    if (depth === 6) {
      const photos = list.filter(f => f.isFile() && IMG.test(f.name)).map(f => f.name).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
      if (!photos.length) return;
      const name = path.basename(dir);
      out.push({ dir, name, photos, done: list.some(f => f.isFile() && f.name === 'orbit-chapter.js') && !REMAKE.has(dir), match: pat.test(name), no: +((/^Chapter-(\d+)/i.exec(name) || [])[1] || 0) });
      return;
    }
    for (const f of list) if (f.isDirectory() && f.name !== 'history' && !f.name.startsWith('_') && !f.name.startsWith('.')) walk(dir + '/' + f.name, depth + 1);
  };
  walk('books', 0);
  // in order: same book together, chapters by number
  const parent = d => d.dir.split('/').slice(0, -1).join('/');
  out.sort((a, b) => parent(a).localeCompare(parent(b), 'en') || a.no - b.no || a.name.localeCompare(b.name));
  return out;
}
const REMAKE = new Set();   // chapters that got new pages from the sorter after their file was made
function lastPhotoTime(dir) {   // seconds of the last commit by someone else (the site, you); 0 when git does not know (then it counts as quiet)
  try { return +git('log', '-1', '--format=%ct', '--perl-regexp', '--author=^(?!' + AUTHOR + ')', '--', dir) || 0; }
  catch (e) { try { return +git('log', '-1', '--format=%ct', '--', dir) || 0; } catch (e2) { return 0; } }
}
function describe(dir) {
  const p = dir.split('/');
  return { group: p[1], school: p[2].replace(/-/g, ' '), cls: p[3].replace(/-/g, ' '), medium: p[4].replace(/-/g, ' '), subject: p[5].replace(/-/g, ' '), folder: p[6] };
}

/* ---------- Gemini ---------- */
const SCHEMA = JSON.parse(read('auto/schema.json'));
const keyState = KEYS.map(() => ({ limitUntil: 0, bad: false }));
class LimitError extends Error {}
async function gemini(parts, system, maxTokens, st, schema = SCHEMA, mock = MOCK) {
  if (mock) return { text: typeof mock === 'function' ? mock(parts) : fs.readFileSync(mock, 'utf8'), model: 'mock', finish: 'STOP' };
  if (!KEYS.length) throw new LimitError('No Gemini key. Add the GEMINI_API_KEYS secret in GitHub (see auto/README.md).');
  let last = '';
  for (const model of st.models) {
    for (let k = 0; k < KEYS.length; k++) {
      const ks = keyState[k];
      if (ks.bad || ks.limitUntil > Date.now()) continue;
      for (let attempt = 0; attempt < 4; attempt++) {
        const body = JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts }],
          generationConfig: { temperature: 0, maxOutputTokens: maxTokens, responseMimeType: 'application/json', responseSchema: schema } });
        let r, d;
        try {
          r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent',
            { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEYS[k] }, body, signal: AbortSignal.timeout(600000) });
          d = await r.json().catch(() => ({}));
        } catch (e) { last = 'network: ' + e.message; await sleep(15000 * (attempt + 1)); continue; }
        if (r.ok) {
          const c = d.candidates && d.candidates[0];
          return { text: ((c && c.content && c.content.parts) || []).map(x => x.text || '').join(''), model, finish: (c && c.finishReason) || '', key: k + 1 };
        }
        last = 'key ' + (k + 1) + ', ' + model + ': ' + ((d.error && d.error.message) || r.status);
        log('Gemini error:', last.slice(0, 200));
        if (r.status === 429) { ks.limitUntil = Date.now() + 60 * 60000; break; }                       // this key is at its limit: next key
        if (r.status >= 500) { await sleep([20, 40, 80, 120][attempt] * 1000); continue; }               // busy: same key again
        if (r.status === 404) break;                                                                       // model gone: next key/model
        if (r.status === 401 || r.status === 403 || /API key/i.test(last)) { ks.bad = true; break; }       // key rejected
        throw new Error(last);                                                                             // 400 etc.: a problem with this chapter
      }
    }
  }
  if (keyState.every(s => s.bad || s.limitUntil > Date.now())) throw new LimitError(last || 'All keys are at their limit');
  throw new Error(last || 'Gemini gave no answer');
}

function check(o) {   // returns a list of problems; empty = good enough to save
  const bad = [];
  if (!o || typeof o !== 'object') return ['not JSON'];
  if (!o.title || !String(o.title).trim()) bad.push('no title');
  if (!Array.isArray(o.words) || o.words.length < 3) bad.push('fewer than 3 words');
  const cw = String(o.context || '').split(/\s+/).filter(Boolean).length;
  if (cw < 60) bad.push('context too short (' + cw + ' words)');
  if (!Array.isArray(o.sections)) bad.push('no sections list');
  else o.sections.forEach((s, i) => { if (!Array.isArray(s.questions)) bad.push('section ' + (i + 1) + ' has no questions list'); });
  return bad;
}
const qCount = o => (o.sections || []).reduce((a, s) => a + (s.questions || []).length, 0);
const unclear = o => (JSON.stringify(o).match(/\[unclear\]/g) || []).length;

async function makeChapter(ch, st) {
  const d = describe(ch.dir), system = read('auto/reference.md');
  let note = ''; try { note = fs.readFileSync(path.join(ROOT, ch.dir, 'notes.txt'), 'utf8').trim(); } catch (e) { /* optional */ }
  const head = [read('auto/task-prompt.md').replace(/\s*The page photos follow, in order\.\s*$/, ''),
    `About this chapter (from the folder names): ${d.group === 'Boards' ? 'Board' : 'School'}: ${d.school}. Class: ${d.cls}. Medium: ${d.medium}. Subject: ${d.subject}. Folder: ${d.folder}. It has ${ch.photos.length} page photo(s).`,
    st.extraInstructions ? 'Extra instructions from the editor (follow them unless they conflict with the rules above):\n' + st.extraInstructions : '',
    note ? 'Notes for this chapter from the editor (notes.txt):\n' + note : '',
    'The page photos follow, in order.'].filter(Boolean).join('\n\n');
  const photoParts = []; let total = 0;
  ch.photos.forEach((f, i) => {
    const b64 = fs.readFileSync(path.join(ROOT, ch.dir, f)).toString('base64'); total += b64.length;
    photoParts.push({ text: '--- Page ' + (i + 1) + ' (' + f + ') ---' }, { inline_data: { mime_type: /png$/i.test(f) ? 'image/png' : /webp$/i.test(f) ? 'image/webp' : 'image/jpeg', data: b64 } });
  });
  if (total > 15000000) throw new Error('Too many or too big photos for one request (' + Math.round(total / 1e6) + ' MB). Split this chapter into two folders.');

  // 1) make it
  let o = null, res, why = '';
  for (const tokens of [st.maxOutputTokens, Math.max(st.maxOutputTokens, 65536)]) {
    res = await gemini([{ text: head }, ...photoParts], system, tokens, st);
    try { o = JSON.parse(res.text); } catch (e) { o = null; }
    const bad = o ? check(o) : [res.finish === 'MAX_TOKENS' ? 'answer was cut off' : 'answer was not valid JSON'];
    if (!bad.length) break;
    why = bad.join(', '); log('first answer not usable:', why); o = null;
  }
  if (!o) throw new Error('Gemini answer not usable: ' + why);

  // 2) second look: compare with the photos and fix what is missing or wrong (kept only if it is still good)
  let reviewed = false;
  if (st.reviewPass) {
    try {
      const rv = await gemini([{ text: 'You made the JSON below from the page photos that follow. Check it against the photos like a careful teacher: every printed exercise question present with its exact number, label, marks and sub-parts; nothing invented; nothing answered or translated; words and context complete enough to answer every question. Return the corrected full JSON (same schema). If it is already correct, return it unchanged.\n\nJSON:\n' + JSON.stringify(o) + '\n\nThe page photos follow, in order.' }, ...photoParts], system + '\n\n' + read('auto/task-prompt.md'), Math.max(st.maxOutputTokens, 65536), st);
      const o2 = JSON.parse(rv.text);
      if (!check(o2).length && qCount(o2) >= qCount(o) * 0.8) { o = o2; reviewed = true; }
    } catch (e) { if (e instanceof LimitError) throw e; log('review skipped:', e.message); }
  }
  return { o, model: res.model, reviewed };
}


/* ---------- sorter: photos in .../<medium>/All/ go into <Subject>/<Chapter-N-title>/ (same as "Sort with AI" in index.html) ---------- */
const SORT_SCHEMA = { type: 'ARRAY', items: { type: 'OBJECT', properties: { photo: { type: 'INTEGER' }, subject: { type: 'STRING' }, chapter_no: { type: 'INTEGER' }, chapter_title: { type: 'STRING' }, confident: { type: 'BOOLEAN' } }, required: ['photo', 'subject', 'chapter_no', 'chapter_title', 'confident'] } };
const cleanName = t => String(t || '').replace(/[\/\\?#%:*"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
const slug = t => t.trim().replace(/[\/\\?#%]+/g, '').replace(/\s+/g, '-');
const chapName = (no, title) => no > 0 ? ('Chapter ' + no + (title ? ' ' + title.slice(0, 40).trim() : '')) : (title.slice(0, 50).trim() || 'Unknown chapter');
const SORT_MOCK = process.env.SORT_MOCK || '';
function findAllFolders(P) {   // books/<kind>/<name>/<class>/<medium>/All
  const out = [], skip = new Set(P.sortUnsure || []);
  const walk = (dir, depth) => {
    let list; try { list = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }); } catch (e) { return; }
    if (depth === 5) {
      if (!/^all$/i.test(path.basename(dir))) return;
      const photos = list.filter(f => f.isFile() && IMG.test(f.name) && !skip.has(dir + '/' + f.name)).map(f => f.name).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
      if (photos.length) out.push({ dir, photos, parent: dir.split('/').slice(0, -1).join('/') });
      return;
    }
    for (const f of list) if (f.isDirectory() && !f.name.startsWith('_') && !f.name.startsWith('.')) walk(dir + '/' + f.name, depth + 1);
  };
  walk('books', 0);
  return out;
}
const subDirs = d => { try { return fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).filter(f => f.isDirectory()).map(f => f.name); } catch (e) { return []; } };
// asks Gemini about one batch; if the answer cannot be read (cut off etc.), tries again with half the photos
async function sortBatch(A, files, known, last, st) {
  const ask = async list => {
    const parts = [{ text: 'Each photo below is one page of a school textbook or workbook (Assam, India; the text may be Assamese, Bengali, English or Hindi). For every photo give: subject = the subject of the book in English (for example Mathematics, General Science, Social Science, English, Assamese, Hindi). ' + (known.length ? 'Reuse one of these existing subject names exactly when it fits: ' + known.join(', ') + '. ' : '') + 'chapter_no = the chapter number as printed on the page or its running header (0 if not visible); chapter_title = the chapter title as printed, in the book\'s own language (empty if not visible). A page with no heading that clearly continues the previous photo belongs to the same chapter, so repeat its subject and chapter. ' + (last ? 'The photo just before this batch was subject "' + last.subject + '", chapter ' + last.no + ' "' + last.title + '". ' : '') + 'Set confident to false for covers, blurry, unreadable or unrelated pages. Return one entry per photo, with photo = its number. Keep chapter_title short (the title only).' }];
    list.forEach((f, k) => parts.push({ text: '--- Photo ' + (k + 1) + ' ---' }, { inline_data: { mime_type: /png$/i.test(f) ? 'image/png' : /webp$/i.test(f) ? 'image/webp' : 'image/jpeg', data: fs.readFileSync(path.join(ROOT, A.dir, f)).toString('base64') } }));
    const out = await gemini(parts, 'You sort textbook page photos. Return only the JSON the schema asks for.', 32000, st, SORT_SCHEMA, SORT_MOCK);
    try { const arr = JSON.parse(out.text); if (Array.isArray(arr)) return arr; } catch (e) { /* below */ }
    throw new Error('Gemini sort answer could not be read (' + (out.finish || 'no reason') + ', ' + String(out.text || '').length + ' chars)');
  };
  try { return [{ files, arr: await ask(files) }]; }
  catch (e) {
    if (e instanceof LimitError || files.length < 2) throw e;
    log('sort answer not usable, trying half batches:', e.message);
    const h = Math.ceil(files.length / 2), a = files.slice(0, h), b = files.slice(h);
    return [{ files: a, arr: await ask(a) }, { files: b, arr: await ask(b) }];
  }
}
// sorts one All folder batch by batch; every batch is moved and saved (pushed) at once, so a later failure keeps the work done
async function sortFolder(A, st, P, onBatch) {
  const known = subDirs(A.parent).filter(x => !/^all$/i.test(x) && x[0] !== '_').map(x => x.replace(/-/g, ' '));
  let last = null; const tot = { moved: 0, unsure: 0, dests: new Set() };
  const B = Math.max(1, Math.min(+st.sortBatch || 10, 10));   // at most 10 photos per request: a bigger answer can be cut off
  for (let i = 0; i < A.photos.length; i += B) {
    const chunk = A.photos.slice(i, i + B);
    log('sorting', A.dir, 'photos', i + 1, '-', i + chunk.length);
    const res = [];
    for (const part of await sortBatch(A, chunk, known, last, st)) {
      part.files.forEach((f, k) => {
        const m = part.arr.find(x => x && +x.photo === k + 1) || {};
        const r = { f, subject: cleanName(m.subject), no: +m.chapter_no || 0, title: cleanName(m.chapter_title) };
        r.ok = !!r.subject && m.confident !== false;
        res.push(r);
        if (r.ok) { last = r; if (!known.some(x => x.toLowerCase() === r.subject.toLowerCase())) known.push(r.subject); }
      });
    }
    // group and move this batch (git mv keeps history); page numbers continue after the ones already in the folder
    const groups = new Map(), unsure = [];
    for (const r of res) {
      if (!r.ok) { unsure.push(r.f); continue; }
      const key = r.subject.toLowerCase() + '|' + (r.no > 0 ? r.no : 't:' + r.title.toLowerCase());
      if (!groups.has(key)) groups.set(key, { subject: r.subject, no: r.no, title: r.title, list: [] });
      const g = groups.get(key); if (!g.title && r.title) g.title = r.title; g.list.push(r.f);
    }
    const dests = [];
    for (const g of groups.values()) {
      const sp = A.parent + '/' + slug(cleanName(g.subject));
      let name = cleanName(chapName(g.no, g.title));
      if (g.no > 0) { const ex = subDirs(sp).find(d => ((d.match(/\d+/) || [])[0]) === String(g.no) && d[0] !== '_'); if (ex) name = ex; }
      else { const ex = subDirs(sp).find(d => d === slug(name)); if (ex) name = ex; }
      const dest = sp + '/' + slug(name);
      fs.mkdirSync(path.join(ROOT, dest), { recursive: true });
      let n = Math.max(0, ...fs.readdirSync(path.join(ROOT, dest)).map(x => +((x.match(/^page-(\d+)/) || [])[1] || 0)));
      if (fs.existsSync(path.join(ROOT, dest, 'orbit-chapter.js'))) REMAKE.add(dest);   // new pages for a finished chapter: make it again
      for (const f of g.list) {
        const ext = (f.match(/\.(jpe?g|png|webp)$/i) || ['.jpg'])[0].toLowerCase();
        const to = dest + '/page-' + String(++n).padStart(3, '0') + ext;
        if (DRY) fs.renameSync(path.join(ROOT, A.dir, f), path.join(ROOT, to)); else git('mv', '--', A.dir + '/' + f, to);
        tot.moved++;
      }
      dests.push(dest); tot.dests.add(dest);
    }
    tot.unsure += unsure.length;
    P.sortUnsure = [...new Set([...(P.sortUnsure || []), ...unsure.map(f => A.dir + '/' + f)])].slice(-2000);
    await onBatch({ done: Math.min(i + B, A.photos.length), of: A.photos.length, dests, moved: tot.moved });
  }
  return { moved: tot.moved, chapters: tot.dests.size, unsure: tot.unsure, dests: [...tot.dests] };
}
/* ---------- Orbit file (same format as orbitJs() in index.html) ---------- */
const js = x => JSON.stringify(x);
const tpl = t => '`' + t.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`';
function orbitJs(o, no, pre) {
  const L = [];
  L.push(`// Chapter ${no} for Orbit, made automatically by BooksForOrbit Auto with Gemini from this folder's page photos.`);
  L.push(`// Check the questions against the book, then paste this object into the chapters array of the course file in orbit-firebase (${ORBIT_REPO}).`);
  L.push('{');
  L.push(`  no: ${no}, title: ${js(o.title)}, kind: ${js(o.kind || '')},`);
  L.push('  words: [');
  (o.words || []).forEach((w, i, a) => L.push(`    [${js(w.term)}, ${js(w.meaning)}]${i < a.length - 1 ? ',' : ''}`));
  L.push('  ],');
  L.push(`  context: ${tpl(o.context || '')},`);
  L.push('  sections: [');
  (o.sections || []).forEach((sc, si, sa) => {
    L.push(`    { title: ${js(sc.title)}, questions: [`);
    (sc.questions || []).forEach((q, qi, qa) => {
      const id = pre + (si ? 's' + (si + 1) + '-' : '') + q.no;
      const f = [`id: ${js(id)}`, `no: ${q.no}`, `label: ${js(q.label || q.no + '.')}`, `text: ${js(q.text)}`];
      if (q.parts && q.parts.length) f.push(`parts: [${q.parts.map(js).join(', ')}]`);
      L.push(`      { ${f.join(', ')} }${qi < qa.length - 1 ? ',' : ''}`);
    });
    L.push(`    ] }${si < sa.length - 1 ? ',' : ''}`);
  });
  L.push('  ]');
  L.push('},');
  return L.join('\n') + '\n';
}
const stamp = () => { const d = new Date(Date.now() + 5.5 * 3600e3), p = n => String(n).padStart(2, '0');   // India time, like the site
  return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + '-' + p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()); };

/* ---------- one run ---------- */
async function main() {
  const t0 = Date.now(), st = settings(), P = loadProgress();
  P.runs = { ...P.runs, lastStart: now() };
  const maxCh = +process.env.MAX_CHAPTERS || Infinity;
  let made = 0;
  const tried = new Set();   // one try per chapter per run: a failing chapter waits 30 minutes, so a short Gemini problem does not use up all its tries
  lastSaved = sig(P);
  if (+st.retry > (+P.retrySeen || 0)) { P.failed = {}; P.sortFailed = {}; P.retrySeen = +st.retry; }
  P.sortFailed = P.sortFailed || {};   // "Try failed chapters again" on the site
  const refresh = () => {
    const all = scan(st), quietBefore = Date.now() / 1000 - st.quietHours * 3600;
    const want = all.filter(c => c.match && !c.done);
    const failedOut = c => (P.failed[c.dir] || {}).count >= st.maxTriesPerChapter;
    const ready = [], waiting = [];
    for (const c of want) {
      const t = lastPhotoTime(c.dir), f = P.failed[c.dir];
      if (f && t * 1000 > Date.parse(f.at)) delete P.failed[c.dir];   // new photos after it failed: try again
      if (failedOut(c) || tried.has(c.dir)) continue;
      (t > quietBefore ? waiting : ready).push(c);
    }
    P.totals = { chapters: all.filter(c => c.match).length, done: all.filter(c => c.match && c.done).length, pending: want.length,
      failed: want.filter(failedOut).length, waitingForPhotos: waiting.length, otherFolders: all.filter(c => !c.match).length,
      unsortedPhotos: findAllFolders(P).reduce((a, x) => a + x.photos.length, 0), unsurePhotos: (P.sortUnsure || []).filter(f => fs.existsSync(path.join(ROOT, f))).length };
    P.next = ready.slice(0, 8).map(c => c.dir);
    P.waiting = waiting.slice(0, 8).map(c => c.dir);
    return ready;
  };
  (P.remake || []).forEach(d => REMAKE.add(d));
  const saveRemake = () => { P.remake = [...REMAKE].filter(d => fs.existsSync(path.join(ROOT, d))); };
  for (const k of Object.keys(P.failed)) if (!fs.existsSync(path.join(ROOT, k)) || fs.existsSync(path.join(ROOT, k, 'orbit-chapter.js'))) delete P.failed[k];

  if (st.paused) { if (P.state === 'paused') { log('paused'); return; } refresh(); P.state = 'paused'; P.message = 'Paused from the site. Turn it back on in Auto AI to continue.'; P.current = null; saveProgress(P); commitPush(['auto/progress.json'], 'Auto: paused'); return; }

  for (;;) {
    // 1) photos waiting in All folders are sorted into chapter folders first (only when no new photo came in the last quietHours)
    if (st.autoSort && Date.now() - t0 < st.maxMinutesPerRun * 60000) {
      const quietBefore = Date.now() / 1000 - st.quietHours * 3600;
      const A = findAllFolders(P).find(x => {
        if (tried.has(x.dir)) return false;
        const t = lastPhotoTime(x.dir), f = P.sortFailed[x.dir];
        if (f && t * 1000 > Date.parse(f.at)) delete P.sortFailed[x.dir];   // new photos after it failed: try again
        if ((P.sortFailed[x.dir] || {}).count >= st.maxTriesPerChapter) return false;   // failed 3 times: waits for you
        return t <= quietBefore;
      });
      if (A) {
        tried.add(A.dir);
        P.state = 'working'; P.current = { dir: A.dir, pages: A.photos.length, startedAt: now(), sorting: true };
        P.message = `Sorting ${A.photos.length} photos of ${A.dir.split('/').slice(2, 5).join(' / ').replace(/-/g, ' ')} into chapter folders.`;
        saveProgress(P); commitPush(['auto/progress.json'], 'Auto: sorting ' + A.dir.split('/').slice(2).join(' / '));
        try {
          const where = A.dir.split('/').slice(2).join(' / ');
          const r = await sortFolder(A, st, P, async b => {   // after every batch: save the moves and the progress
            saveRemake(); refresh();
            P.message = `Sorting photos of ${where.replace(/-/g, ' ')}: ${b.done} of ${b.of} checked, ${b.moved} moved into chapter folders so far.`;
            saveProgress(P);
            commitPush([A.dir, ...b.dests, 'auto/progress.json'], `Auto: sorting ${where} (${b.done} of ${b.of} photos checked)`);
          });
          saveRemake(); P.current = null; refresh();
          delete P.sortFailed[A.dir];
          P.recent.unshift({ dir: A.dir, at: now(), result: 'sorted', moved: r.moved, chapters: r.chapters, unsure: r.unsure });
          P.message = `Sorted ${r.moved} photos into ${r.chapters} chapter folder(s)` + (r.unsure ? `; ${r.unsure} unclear page(s) stay in All.` : '.');
          saveProgress(P);
          commitPush(['auto/progress.json'], `Auto: sorted ${r.moved} photos from ${where} into ${r.chapters} chapter folder(s)`);
        } catch (e) {
          P.current = null;
          if (e instanceof LimitError) { P.state = 'waiting-limit'; P.message = 'Gemini limit reached for now (' + e.message.slice(0, 160) + '). It tries again in the next run.'; break; }
          const sf = P.sortFailed[A.dir] = { count: ((P.sortFailed[A.dir] || {}).count || 0) + 1, lastError: 'Sorting: ' + String(e.message).slice(0, 280), at: now() };
          P.recent.unshift({ dir: A.dir, at: now(), result: 'failed', error: sf.lastError, try: sf.count });
          if (!DRY) { try { git('reset', '-q', '--hard', 'HEAD'); } catch (e2) { /* only the unsaved batch is undone; saved batches stay */ } }
          refresh(); saveProgress(P); commitPush(['auto/progress.json'], 'Auto: could not sort ' + A.dir.split('/').slice(2).join(' / '));
        }
        continue;
      }
    }
    // 2) make the next chapter
    const ready = refresh();
    if (!ready.length) {
      P.state = 'idle'; P.current = null;
      const left = P.totals.pending - P.totals.failed - P.totals.waitingForPhotos;
      P.message = [left > 0 ? `${left} chapter(s) failed once in this run and get another try in the next run.` : '',
        P.totals.waitingForPhotos ? `${P.totals.waitingForPhotos} chapter(s) got new photos in the last ${st.quietHours} h and start after that.` : '',
        P.totals.failed ? `${P.totals.failed} chapter(s) failed ${st.maxTriesPerChapter} times and need you (see Could not make).` : '',
        P.totals.unsortedPhotos ? `${P.totals.unsortedPhotos} photo(s) in All folders are sorted when no new photo comes for ${st.quietHours} h.` : '',
        P.totals.unsurePhotos ? `${P.totals.unsurePhotos} unclear photo(s) stay in All for you to sort.` : '',
        Object.values(P.sortFailed || {}).filter(f => f.count >= st.maxTriesPerChapter).length ? `${Object.values(P.sortFailed).filter(f => f.count >= st.maxTriesPerChapter).length} All folder(s) could not be sorted ${st.maxTriesPerChapter} times; press Try failed chapters again or add photos.` : '',
        ].filter(Boolean).join(' ') || 'All chapters are done. Add photos of a new chapter and it starts automatically.';
      break;
    }
    if (made >= maxCh || Date.now() - t0 > st.maxMinutesPerRun * 60000) { P.state = 'waiting-next-run'; P.current = null; P.message = `${ready.length} chapter(s) left. Continues in the next run (every 30 minutes).`; break; }

    const ch = ready[0], d = describe(ch.dir), started = Date.now();
    tried.add(ch.dir);
    P.state = 'working'; P.current = { dir: ch.dir, pages: ch.photos.length, startedAt: now() };
    P.message = `Making ${d.subject} / ${ch.name} (${d.cls}, ${d.school}). ${ready.length} chapter(s) in the queue.`;
    saveProgress(P); commitPush(['auto/progress.json'], 'Auto: working on ' + ch.dir.split('/').slice(3).join(' / '));
    log('making', ch.dir);
    try {
      const r = await makeChapter(ch, st);
      const no = ch.no || 1, file = orbitJs(r.o, no, 'ch' + no + '-');
      fs.writeFileSync(path.join(ROOT, ch.dir, 'orbit-chapter.js'), file);
      fs.mkdirSync(path.join(ROOT, ch.dir, 'history'), { recursive: true });
      const hist = ch.dir + '/history/orbit-chapter-' + stamp() + '.js';
      fs.writeFileSync(path.join(ROOT, hist), file);
      delete P.failed[ch.dir]; made++; REMAKE.delete(ch.dir); saveRemake();
      const q = qCount(r.o), u = unclear(r.o);
      const checkNote = [q ? '' : 'no exercise questions found', u > 3 ? u + ' unclear words' : ''].filter(Boolean).join(', ');
      P.recent.unshift({ dir: ch.dir, at: now(), result: 'done', title: r.o.title, words: (r.o.words || []).length, questions: q, unclear: u,
        model: r.model, reviewed: r.reviewed, seconds: Math.round((Date.now() - started) / 1000), check: checkNote });
      P.current = null; refresh();
      P.message = `Finished ${d.subject} / ${ch.name}.`;
      saveProgress(P);
      commitPush([ch.dir + '/orbit-chapter.js', hist, 'auto/progress.json'], `Auto: ${d.subject} ${ch.name} done (${P.totals.done} of ${P.totals.chapters})`);
      log('done', ch.dir, q + ' questions');
    } catch (e) {
      P.current = null;
      if (e instanceof LimitError) { P.state = 'waiting-limit'; P.message = 'Gemini limit reached for now (' + e.message.slice(0, 160) + '). It tries again in the next run.'; break; }
      const f = P.failed[ch.dir] = { count: ((P.failed[ch.dir] || {}).count || 0) + 1, lastError: String(e.message).slice(0, 300), at: now() };
      P.recent.unshift({ dir: ch.dir, at: now(), result: 'failed', error: f.lastError, try: f.count });
      log('failed', ch.dir, e.message);
      refresh(); saveProgress(P);
      commitPush(['auto/progress.json'], 'Auto: could not make ' + ch.dir.split('/').slice(3).join(' / ') + ' (try ' + f.count + ')');
    }
    await sleep(st.pauseBetweenChaptersSeconds * 1000);
  }
  P.runs.lastEnd = now(); P.runs.madeLastRun = made;
  if (sig(P) === lastSaved) { log('nothing changed, no commit'); return; }   // no empty "idle" commit every 30 minutes
  saveProgress(P); commitPush(['auto/progress.json'], 'Auto: ' + P.state);
}
main().catch(e => { console.error(e); try { const P = loadProgress(); P.state = 'error'; P.current = null; P.message = 'Run stopped: ' + String(e.message).slice(0, 200); saveProgress(P); commitPush(['auto/progress.json'], 'Auto: error'); } catch (e2) { /* ignore */ } process.exit(1); });
