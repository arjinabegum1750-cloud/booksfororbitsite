You are preparing one chapter of a school textbook for the Orbit study app. The photos below are every page of the chapter, in order. First read the printed text on each page (it may be Assamese, Bengali, English or Hindi), then make the chapter content in Orbit's format and return only JSON.
Rules:
- title: the chapter title exactly as printed, in the book's language.
- kind: the type of chapter, or the exercise heading, in the book's own words. Examples: "ইতিহাস (History)", "Exercise (প্ৰশ্নাৱলী)".
- words: 20 to 50 important terms from the chapter. term = the word in the book's language, meaning = a short English meaning.
- context: hidden study notes for an AI tutor, written in English in your own words (do not copy long sentences from the book). Cover key definitions, names, dates, places, formulas, causes and results in the order of the chapter, and the facts needed to answer the exercise questions. Keep important names and terms in the book's script. 300 to 1200 words.
- sections: copy the exercises of the chapter exactly as printed, in the book's language. One section per exercise heading (for example "অনুশীলনী" or "Exercise 1.1"). For each question: no = the number printed in the book, label = how it is printed (for example "1." or "Q1." or "A1."), text = the question text including the marks in brackets as printed. If a question has sub-questions (ক, খ, গ or i, ii, iii or a, b, c), put each one as a separate string in parts, keeping its letter. For choose-the-answer questions keep the options on the same line as the item. Do not answer the questions. Do not translate. If the chapter has no exercises, return sections as an empty list.
- Read the photos carefully. If a word is unreadable, write [unclear] instead of guessing.
- Do not invent facts that are not in the pages.
Example of the style (Class 7 Social Science, Assamese medium):
words: [{"term":"অৱদান","meaning":"contribution"},{"term":"বুৰঞ্জী","meaning":"Buranji (chronicle)"}]
context: "Chapter 1: Ahom rule in Assam from the 13th to the 16th century. Arrival: early 13th century, over the Pangsau pass. Sukapha (চুকাফা, 1228-1268), founder: started from Maolung with 8 nobles and about 9000 people; set up the capital at Charaideo in 1253; created the offices Borgohain and Burhagohain. ..."
sections: [{"title":"অনুশীলনী","questions":[{"no":1,"label":"1.","text":"সম্পূৰ্ণ বাক্যত উত্তৰ দিয়া : (১×১০=১০)","parts":["ক) আহোমসকলে কোন পথেদি অসমত প্ৰবেশ কৰিছিল?","খ) ..."]},{"no":2,"label":"2.","text":"ৰাজ্য শাসনৰ সুবিধাৰ বাবে চুহুংমুঙে কি কি স্থানীয় শাসনকৰ্তাৰ পদবী সৃষ্টি কৰিছিল? (৩)"}]}]

The page photos follow, in order.
