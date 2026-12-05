# Auto AI - 24x7 chapter maker

GitHub Actions par har 30 minute me chalta hai. Aapka computer on rakhne ki zarurat nahi.

## Kya karta hai
0. Pehle `books/.../<Medium>/All/` folders ki photos ko AI subject aur chapter folders me baantta hai
   (site ke "Sort with AI" jaisa, 20-20 photos ke batch). Jo page clear nahi (cover, blurry), woh All me hi rehta hai
   aur dobara nahi bheja jaata. Kisi bane hue chapter me naye pages aaye to woh chapter dobara banta hai.
1. `books/.../<Subject>/Chapter-N-.../` folders dekhta hai jinme photos hain par `orbit-chapter.js` nahi hai.
2. Ek-ek karke, order me (ek kitab ke chapters number ke hisaab se), Gemini se chapter banwata hai.
   Prompt aur format bilkul wahi hai jo site ka "Make Orbit file" button use karta hai.
3. Gemini ko poora context diya jaata hai: `auto/reference.md` (Orbit kya hai, rules), `auto/task-prompt.md`
   (site wala prompt), folder se school/class/medium/subject, aur photos.
4. Second check: Gemini apni file ko photos se dobara milata hai aur galti theek karta hai.
5. Har chapter ke baad `orbit-chapter.js` + `history/` copy save aur push karta hai. `auto/progress.json` update hota hai.
6. Progress: site par **Auto AI** page, ya repo me commits ("Auto: ... done (5 of 20)"), ya Actions tab.

## Rules jo apne aap lagte hain
- Jis chapter me pichhle 2 ghante me nayi photo aayi, use abhi nahi banata (aadha upload hua chapter na bane).
- Fail hone par agla try agle run me. 3 baar fail = "Need you" list. Nayi photo daalne par ya
  "Try failed chapters again" dabane par phir se try.
- Gemini ki daily limit khatam = ruk jaata hai, agle run me apne aap phir try.
- `Chapter-N-...` naam wale folders hi bante hain (CONTENTS, সূচীপত্র jaise folders nahi).
- All folder bhi tabhi sort hota hai jab 2 ghante se usme nayi photo nahi aayi.

## Aap kya badal sakte ho (site ke Auto AI page se, ya file edit karke)
- `auto/settings.json`: pause, models, second check, autoSort, quietHours, extraInstructions.
- `auto/reference.md`: Orbit ke rules (English me). AI isi ko follow karta hai.
- Kisi ek chapter ke liye: us chapter folder me `notes.txt` (English me instructions).

## Ek baar setup
1. Yeh files repo me daalo aur push karo.
2. GitHub par repo kholo: Settings > Secrets and variables > Actions > New repository secret.
   Name: `GEMINI_API_KEYS`, Secret: apni Gemini key (ek se zyada ho to comma laga kar).
3. Actions tab > "Orbit auto chapters" > Run workflow (pehli baar turant shuru karne ke liye).

Repo private karoge to GitHub free me sirf 2000 minute/month deta hai. Tab `.github/workflows/orbit-auto.yml`
me cron ko `'7 */2 * * *'` (har 2 ghante) kar dena.
