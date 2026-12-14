# Elimu24 Set Books – content workflow (Developer 24PCM)

## 1. What is built
- `content/setbooks.js` – the verified catalogue (title, authors, publisher, genre, language, status, period, level, source links, date checked).
- `books.js` – the Set Books screens (list and book page). Study notes show only when real notes exist for a book.
- Firebase (optional): `elimu24/setbookContent/<bookId>` holds notes so they can be added without redeploying. Everyone can read, only admins can write (rules added).

## 2. Status of the catalogue (checked 2026-12-15)
Checked against the Ministry circular MOE.HQS/3/6/56/VOL.2 of 23 Feb 2026 (as reproduced on Arena.co.ke and Education News Hub). Both are secondary copies, so each book carries a "confirm against the original circular" note.
- Corrections to the first list: *Voices from the Woods* is a SET BOOK (poems). Only *Master Poetry* and *Oral Literature for Senior School* are reference texts. *Dila ya Ushairi* and *Upeo wa Marejeleo ya Fasihi Simulizi* are shown as reference (poetry and oral-literature textbooks), *Dunia ya Washairi* as the diwani; confirm these three in the original.
- The circular does NOT say which play, novel, tamthilia or riwaya belongs to which grade, so no grade was guessed.
- Publishers of *Fumbo la Baba* and *Jahazi la Mchongoma* are not confirmed (sources are garbled), so they are left blank.
- The circular says more titles will be listed "in due course" (e.g. other tamthilia, riwaya, biography and fiction textbook). They are NOT added until named.
- *Bembea ya Maisha* and *The Fathers of Nations* are not in the 2026–2030 list. They are on the previous 8-4-4 list (2022–2026) as "Bembea" (Timothy Moriasi) and "Fathers of Nations" (Paul B. Vitta). They are shown under "Previous list" for Form 3 and Form 4. Confirm the exact title of "Bembea".
- Junior School: no national literature set books could be verified, so the section is empty by design.

## 3. How we add notes for one book (repeat for every book)
1. SOURCE: you give me the text in parts (typed or photographed chapter by chapter, or a teacher's notes you have the right to share). I do not know these new books well enough to write from memory, and I will not guess.
2. I write ORIGINAL notes in my own words, one section at a time: introduction, chapter summaries, characters, themes, style, vocabulary, short quotations, revision Q&A, practice questions, teacher/student notes.
3. CHECK: a teacher of the subject reads it. Mark `reviewedBy` and `reviewedOn`.
4. PUBLISH: add the notes to `content/notes-<book-id>.js` (or paste into Firebase `elimu24/setbookContent/<book-id>`), add the script tag, bump `sw.js`.
5. Update the book's `verification` if you confirm it in the original circular.

Suggested order: 1) Dreams Denied, 2) Dear Mama, 3) The Gold Coin and Other Stories, 4) The Parting Clouds, 5) Voices from the Woods, then Fasihi: Mlemavu? Sio Mimi, Fumbo la Baba, Jahazi la Mchongoma, Kichaa cha Mlungula, Dunia ya Washairi; then reference texts.

## 4. Shape of a notes file
```js
// content/notes-dreams-denied.js   (EXAMPLE SHAPE ONLY – the words below are placeholders)
ELIMU.setbookContent["dreams-denied"] = {
  intro: "Plain text. Blank line = new paragraph.",
  chapters:   [ { title: "Scene 1", summary: "Our own words." } ],
  characters: [ { name: "Name", desc: "Role, traits, how the writer shows them." } ],
  themes:     [ { name: "Theme", desc: "How the book shows it." } ],
  style:      [ { name: "Device", desc: "Example and effect." } ],
  vocab:      [ { word: "word", meaning: "meaning" } ],
  quotes:     [ { text: "Very short quotation", note: "Where it is and why it matters" } ],
  revision:   [ { q: "Question", a: "Model answer" } ],
  practice:   [ { q: "Exam-style question", a: "Marking guide" } ],
  notes: "Teacher and student notes.",
  videos:     [ { title: "Chapter 1 explained", url: "https://youtu.be/XXXXXXXXXXX" } ],
  reviewedBy: "Teacher name", reviewedOn: "2027-01-15"
};