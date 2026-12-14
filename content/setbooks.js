/* Elimu24 – Literature and Set Books catalogue (Developer 24PCM).
   RULES: only books confirmed in an official approved list are added. Never invent titles, authors, publishers or content.
   Every book records its source, status, and the date it was checked. Practice questions are NOT official KNEC papers.

   status:  "set" = prescribed set book | "reference" = approved reference text | "legacy" = previous 8-4-4 list
   verification.level:  "secondary" = matches the Ministry circular as reproduced by news/education sites; still to be checked against the original PDF
                        "single"    = only one secondary source found
   Study notes for each book go in ELIMU.setbookContent["book-id"] (see SETBOOKS-WORKFLOW.md for the exact shape). */
(function (E) {
  var CIRC = { name: "Ministry of Education circular MOE.HQS/3/6/56/VOL.2, 23 Feb 2026 (Senior School set books 2026–2030), as reproduced on Arena.co.ke",
    url: "https://arena.co.ke/ministry-circular-guide-for-fasihi-set-books-for-senior-schools/" };
  var NEWS = { name: "Education News Hub – approved senior school set books list", url: "https://educationnewshub.co.ke/approved-senior-school-set-books-for-literature-in-english-and-fasihi-ya-kiswahili-updated-list/" };
  var OLD = { name: "Jitimu – approved secondary school set books 2022–2026 (cites KICD / Ministry release)", url: "https://www.jitimu.com/2022/03/approved-secondary-school-set-books-2022-2026/" };
  var CHECKED = "2026-12-15";
  function v(level, sources, todo) { return { level: level, checkedOn: CHECKED, sources: sources, todo: todo || "Confirm against the original circular on the Ministry of Education / KICD website." }; }

  E.setbookGroups = [
    { id: "sen-en", title: "Literature in English", sub: "Senior School 2026–2030 · set books", lang: "en" },
    { id: "sen-en-ref", title: "Literature in English", sub: "Senior School · reference texts (not set books)", lang: "en" },
    { id: "sen-sw", title: "Fasihi ya Kiswahili", sub: "Shule ya Upili 2026–2030 · vitabu teule", lang: "sw" },
    { id: "sen-sw-ref", title: "Fasihi ya Kiswahili", sub: "Shule ya Upili · vitabu vya marejeleo", lang: "sw" },
    { id: "junior", title: "Junior School (Grades 7, 8 and 9)", sub: "Literature readers", lang: "en", empty: "No national literature set books have been verified for Grades 7, 8 and 9 yet. Readers will only be added after their title, author, publisher and approval are confirmed with KICD." },
    { id: "legacy", title: "Previous list (8-4-4, 2022–2026)", sub: "For Form 3 and Form 4 learners. Ask your teacher which texts apply to your KCSE year.", lang: "en" }
  ];

  E.setbooks = [
    /* ---------- Senior School · English Literature (set books) ---------- */
    { id: "dreams-denied", group: "sen-en", title: "Dreams Denied", authors: ["James Karuga"], publisher: "Storymoja", genre: "Play", lang: "en", status: "set",
      period: "2026–2030", grades: "Grades 10–12 (the circular assigns plays by origin: Kenya in Grade 10, Africa in Grade 11, the rest of the world in Grade 12, but does not say which play is for which grade)",
      verification: v("secondary", [CIRC, NEWS]) },
    { id: "dear-mama", group: "sen-en", title: "Dear Mama", authors: ["Kinyanjui Kombani"], publisher: "Oxford University Press", genre: "Autobiography", lang: "en", status: "set",
      period: "2026–2030", grades: "One text for Grades 10–12", verification: v("secondary", [CIRC, NEWS]) },
    { id: "gold-coin", group: "sen-en", title: "The Gold Coin and Other Stories", authors: ["Henry Indangasi", "Charles Gecaga", "Anna Kula", "Muchiri Mukunga", "Larry Ndivo"],
      publisher: "Kenya Literature Bureau", genre: "Short stories", lang: "en", status: "set", period: "2026–2030", grades: "Grades 10–12", verification: v("secondary", [CIRC, NEWS]) },
    { id: "parting-clouds", group: "sen-en", title: "The Parting Clouds", authors: ["Ken Kamoche"], publisher: "East African Educational Publishers", genre: "Novel", lang: "en", status: "set",
      period: "2026–2030", grades: "Grades 10–12 (the circular assigns novels by origin; the grade for this novel is not stated)", verification: v("secondary", [CIRC, NEWS]) },
    { id: "voices-woods", group: "sen-en", title: "Voices from the Woods", authors: ["Christopher Okemwa"], publisher: "East African Educational Publishers", genre: "Poetry anthology", lang: "en", status: "set",
      period: "2026–2030", grades: "Grades 10–12", statusNote: "Listed in the circular as the anthology of poems (a set book), not a reference text.", verification: v("secondary", [CIRC, NEWS]) },

    /* ---------- Senior School · English reference texts ---------- */
    { id: "master-poetry", group: "sen-en-ref", title: "Master Poetry", authors: ["Abigail Kinya", "Lucas Wafula", "Otunga Oloo"], publisher: "Booklyst Press Limited", genre: "Poetry textbook", lang: "en", status: "reference",
      period: "2026–2030", grades: "Grades 10–12", statusNote: "Reference text for learning poetry. Learners are assessed on set books. The third author's name is printed differently in sources (Otunga Oloo is the most common form).", verification: v("secondary", [CIRC, NEWS]) },
    { id: "oral-lit-senior", group: "sen-en-ref", title: "Oral Literature for Senior School", authors: ["Mark Chitambe", "Juvenalis Mwairumba", "Judith Onywany"], publisher: "Moran (E.A.) Publishers Ltd", genre: "Oral literature textbook", lang: "en", status: "reference",
      period: "2026–2030", grades: "Grades 10–12", statusNote: "Reference text.", verification: v("secondary", [CIRC, NEWS]) },

    /* ---------- Senior School · Fasihi ya Kiswahili ---------- */
    { id: "mlemavu", group: "sen-sw", title: "Mlemavu? Sio Mimi", authors: ["Godfrey Ipalei"], publisher: "Oxford University Press", genre: "Tawasifu (wasifu wa mtu binafsi)", lang: "sw", status: "set",
      period: "2026–2030", grades: "Kidato/Gredi ya 10 pekee (Grade 10 only)", verification: v("secondary", [CIRC, NEWS]) },
    { id: "fumbo-la-baba", group: "sen-sw", title: "Fumbo la Baba", authors: ["Kenna Wasike"], publisher: "", publisherNote: "Publisher not confirmed: sources print it differently.", genre: "Riwaya", lang: "sw", status: "set",
      period: "2026–2030", grades: "Riwaya hupangwa kila gredi (la kwanza, la pili, la tatu). Gredi ya kitabu hiki haijatajwa.", verification: v("secondary", [CIRC, NEWS], "Confirm the publisher and the grade in the original circular.") },
    { id: "jahazi-mchongoma", group: "sen-sw", title: "Jahazi la Mchongoma", authors: ["George Okach"], publisher: "", publisherNote: "Publisher not confirmed: one source says Mountain Top, another prints it unclearly.", genre: "Tamthilia", lang: "sw", status: "set",
      period: "2026–2030", grades: "Tamthilia hupangwa kila gredi (la kwanza, la pili, la tatu). Gredi ya kitabu hiki haijatajwa.", verification: v("secondary", [CIRC, NEWS], "Confirm the publisher and the grade in the original circular.") },
    { id: "kichaa-mlungula", group: "sen-sw", title: "Kichaa cha Mlungula na Hadithi Nyingine", authors: ["Hamisi Babusa", "Clara Momanyi", "Kenna Wasike", "and about 21 other contributors"], publisher: "Storymoja", genre: "Hadithi fupi", lang: "sw", status: "set",
      period: "2026–2030", grades: "Gredi ya 10–12", verification: v("secondary", [CIRC, NEWS]) },
    { id: "dunia-washairi", group: "sen-sw", title: "Dunia ya Washairi", authors: ["Timothy Arege", "Mwalala M. Nyanje", "Joseph S. Kiponda", "Naima M. Abdallah", "Boukheit Amana"], publisher: "Access Publishers Limited", genre: "Diwani ya mashairi", lang: "sw", status: "set",
      period: "2026–2030", grades: "Gredi ya 10–12", statusNote: "Listed as the diwani ya mashairi. Confirm its status in the original circular.", verification: v("secondary", [CIRC, NEWS]) },

    /* ---------- Senior School · Fasihi reference texts ---------- */
    { id: "dila-ushairi", group: "sen-sw-ref", title: "Dila ya Ushairi", authors: ["Timothy Arege"], publisher: "Access Publishers Limited", genre: "Kitabu cha ushairi", lang: "sw", status: "reference",
      period: "2026–2030", grades: "Gredi ya 10–12", statusNote: "Listed as the poetry textbook. The circular's notes call poetry textbooks reference texts. Confirm in the original circular.", verification: v("secondary", [CIRC, NEWS]) },
    { id: "upeo-fasihi-simulizi", group: "sen-sw-ref", title: "Upeo wa Marejeleo ya Fasihi Simulizi", authors: ["Mziwanda Banda", "and seven co-authors"], publisher: "East African Educational Publishers", genre: "Kitabu cha fasihi simulizi", lang: "sw", status: "reference",
      period: "2026–2030", grades: "Gredi ya 10–12", statusNote: "Listed as the oral literature textbook (reference). Confirm in the original circular.", verification: v("secondary", [CIRC, NEWS]) },

    /* ---------- Previous 8-4-4 list (2022–2026) ---------- */
    { id: "fathers-of-nations", group: "legacy", title: "Fathers of Nations", authors: ["Paul B. Vitta"], publisher: "Oxford University Press", genre: "Novel", lang: "en", status: "legacy",
      period: "2022–2026", grades: "Form 3 and Form 4 (compulsory)", statusNote: "Learners often write it as “The Fathers of Nations”; the list gives “Fathers of Nations”.", verification: v("single", [OLD]) },
    { id: "samaritan", group: "legacy", title: "The Samaritan", authors: ["John Lara"], publisher: "Kenya Literature Bureau", genre: "Play", lang: "en", status: "legacy",
      period: "2022–2026", grades: "Form 3 and Form 4 (compulsory)", verification: v("single", [OLD]) },
    { id: "artist-floating-world", group: "legacy", title: "Artist of the Floating World", authors: ["Kazuo Ishiguro"], publisher: "Longhorn Publishers", genre: "Novel (optional)", lang: "en", status: "legacy",
      period: "2022–2026", grades: "Form 3 and Form 4 (optional)", verification: v("single", [OLD]) },
    { id: "silent-song", group: "legacy", title: "A Silent Song and Other Stories", authors: ["Godwin Siundu (editor)"], publisher: "Spotlight Publishers", genre: "Short stories (optional)", lang: "en", status: "legacy",
      period: "2022–2026", grades: "Form 3 and Form 4 (optional)", verification: v("single", [OLD]) },
    { id: "parliament-owls", group: "legacy", title: "A Parliament of Owls", authors: ["Adipo Sidang"], publisher: "East African Educational Publishers", genre: "Play (optional)", lang: "en", status: "legacy",
      period: "2022–2026", grades: "Form 3 and Form 4 (optional)", verification: v("single", [OLD]) },
    { id: "bembea", group: "legacy", title: "Bembea", altTitle: "Many learners call it “Bembea ya Maisha”", authors: ["Timothy Moriasi"], publisher: "Access Publishers", genre: "Tamthilia", lang: "sw", status: "legacy",
      period: "2022–2026", grades: "Kidato cha 3 na 4 (lazima)", statusNote: "The list names the play “Bembea”. Confirm the exact title and author.", verification: v("single", [OLD], "Confirm the exact title and author with the school or the original list.") },
    { id: "mapambazuko", group: "legacy", title: "Mapambazuko ya Machweo na Hadithi Nyingine", authors: [], publisher: "Mountaintop Publishers", genre: "Hadithi fupi", lang: "sw", status: "legacy",
      period: "2022–2026", grades: "Kidato cha 3 na 4 (lazima)", statusNote: "Authors are not listed in the source.", verification: v("single", [OLD]) },
    { id: "nguu-za-jadi", group: "legacy", title: "Nguu za Jadi", authors: ["Clara Momanyi"], publisher: "Queenex Publishers", genre: "Riwaya", lang: "sw", status: "legacy",
      period: "2022–2026", grades: "Kidato cha 3 na 4 (lazima)", verification: v("single", [OLD]) }
  ];

  /* Study notes per book are added here, one book at a time, after the text has been read and checked.
     Empty on purpose: nothing is shown as ready until real, reviewed notes exist. */
  E.setbookContent = E.setbookContent || {};
})(window.ELIMU);