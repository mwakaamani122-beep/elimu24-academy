/* Elimu24 Set Books section: the verified catalogue, and a page for each book.
   Study notes appear only when real content exists for a book (content/setbooks.js or the cloud copy). */
(function () {
  "use strict";
  var E = window.ELIMU, app = E.app, C = window.ELIMU_CONFIG, h = app.h, CKEY = "elimu24_books_v1";
  var cloud = {};

  var SECTIONS = [
    ["intro", "Introduction and background", "🏛️"], ["chapters", "Chapter-by-chapter summaries", "📑"], ["characters", "Characters and characterisation", "🧑‍🤝‍🧑"],
    ["themes", "Themes and subthemes", "💡"], ["style", "Style and literary devices", "🎨"], ["vocab", "Vocabulary and difficult words", "🔤"],
    ["quotes", "Important quotations", "❝"], ["revision", "Revision questions and model answers", "📝"], ["practice", "Exam-style practice (AI-written)", "🎯"],
    ["notes", "Teacher and student notes", "👩‍🏫"], ["videos", "Video lessons", "🎬"]
  ];

  function bookById(id) { return E.setbooks.filter(function (b) { return b.id === id; })[0]; }
  function content(id) { return cloud[id] || (E.setbookContent && E.setbookContent[id]) || null; }
  function has(c, k) { var v = c && c[k]; return !!v && (typeof v === "string" ? v.trim() : v.length); }
  function readyCount(id) { var c = content(id); return SECTIONS.filter(function (s) { return has(c, s[0]); }).length; }
  var BADGE = { set: "Set book", reference: "Reference", legacy: "Previous list" };

  /* optional copy of the notes kept in Firebase, so they can be added without redeploying the site */
  function loadCloud() {
    try { cloud = JSON.parse(localStorage.getItem(CKEY) || "{}") || {}; } catch (e) { cloud = {}; }
    if (!app.fbOn() || !navigator.onLine || !window.fetch) return;
    fetch(window.ELIMU_FIREBASE.databaseURL.replace(/\/$/, "") + "/" + C.dbRoot + "/setbookContent.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (o) {
        if (!o || typeof o !== "object") return;
        cloud = o; try { localStorage.setItem(CKEY, JSON.stringify(o)); } catch (e) {}
        var v = app.route().v; if (v === "books" || v === "book") app.render();
      }).catch(function () {});
  }

  function vBooks() {
    var body = '<button class="back" data-go="learn">‹ Back</button><h2>📖 Set books</h2>' +
      '<section class="card"><p>The books learners read for literature, listed from the official approved lists. Each book is checked and marked before it is added. Study notes are added book by book.</p></section>';
    E.setbookGroups.forEach(function (g) {
      var list = E.setbooks.filter(function (b) { return b.group === g.id; });
      body += "<h3>" + h(g.title) + '</h3><p class="note">' + h(g.sub) + "</p>";
      if (!list.length) { body += '<div class="card empty"><p>' + h(g.empty || "Nothing here yet.") + "</p></div>"; return; }
      body += list.map(function (b) {
        var n = readyCount(b.id);
        return '<button class="row" data-go="book" data-sid="' + h(b.id) + '"><span class="ico">' + (b.lang === "sw" ? "📗" : "📘") + "</span><span><b>" + h(b.title) + "</b><small>" +
          h(b.authors.join(", ") || "Author not listed") + " · " + h(b.genre) + " · " + h(BADGE[b.status]) + " · " + (n ? n + " of " + SECTIONS.length + " sections ready" : "Notes coming soon") + "</small></span><em>›</em></button>";
      }).join("");
    });
    app.root.innerHTML = app.shell("learn", body);
  }

  function rows(arr, fn) { return arr.map(fn).join(""); }
  function renderSection(k, v) {
    if (typeof v === "string") return "<p>" + h(v).replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>") + "</p>";
    if (k === "chapters") return rows(v, function (c) { return "<h4>" + h(c.title) + "</h4><p>" + h(c.summary) + "</p>"; });
    if (k === "characters" || k === "themes" || k === "style") return rows(v, function (c) { return "<p><b>" + h(c.name) + ":</b> " + h(c.desc) + "</p>"; });
    if (k === "vocab") return rows(v, function (c) { return "<p><b>" + h(c.word) + "</b> – " + h(c.meaning) + "</p>"; });
    if (k === "quotes") return rows(v, function (c) { return "<p>“" + h(c.text) + "”" + (c.note ? "<br><small>" + h(c.note) + "</small>" : "") + "</p>"; });
    if (k === "revision" || k === "practice") return (k === "practice" ? '<p class="note">These practice questions were written by Elimu24. They are not official KNEC questions.</p>' : "") +
      rows(v, function (c, i) { return "<p><b>" + (i + 1) + ". " + h(c.q) + "</b></p><p>" + h(c.a) + "</p>"; });
    if (k === "videos") return rows(v, function (c) {
      var id = app.youtubeId(c.url);
      return id ? "<h4>" + h(c.title) + '</h4><div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="' + h(c.title) + '" allowfullscreen loading="lazy"></iframe></div>' : "";
    });
    return "";
  }

  function vBook() {
    var b = bookById(app.route().sid);
    if (!b) return app.go("books");
    var c = content(b.id), ver = b.verification, srcs = ver.sources.map(function (s) { return '<li><a target="_blank" rel="noopener" href="' + h(s.url) + '">' + h(s.name) + "</a></li>"; }).join("");
    var secs = SECTIONS.map(function (s) {
      var ok = has(c, s[0]);
      return ok ? '<details class="card sec" open><summary><b>' + s[2] + " " + s[1] + "</b></summary>" + renderSection(s[0], c[s[0]]) + "</details>"
        : '<div class="card sec soon"><b>' + s[2] + " " + s[1] + '</b><small>🚧 Coming soon</small></div>';
    }).join("");
    var body = '<button class="back" data-go="books">‹ All set books</button>' +
      '<section class="card"><div class="cover ' + (b.lang === "sw" ? "sw" : "en") + '"><span>' + (b.lang === "sw" ? "📗" : "📘") + "</span><i>" + h(b.title) + "</i></div><h2>" + h(b.title) + "</h2>" +
      (b.altTitle ? "<p><small>" + h(b.altTitle) + "</small></p>" : "") +
      "<p><b>" + h(b.authors.join(", ") || "Author not listed") + "</b></p>" +
      "<p>Publisher: " + h(b.publisher || "to be confirmed") + (b.publisherNote ? "<br><small>" + h(b.publisherNote) + "</small>" : "") + "</p>" +
      "<p>Type: " + h(b.genre) + " · " + (b.lang === "sw" ? "Kiswahili" : "English") + "<br>Status: <b>" + h(BADGE[b.status]) + "</b> · " + h(b.period) + "<br>Level: " + h(b.grades) + "</p>" +
      (b.statusNote ? '<p class="note">' + h(b.statusNote) + "</p>" : "") +
      '<p class="note">Cover picture: not added yet. Publishers’ covers are used only with permission.</p></section>' +
      '<section class="card"><h3>' + (ver.level === "secondary" ? "✅ Checked in the approved list" : "⚠️ Needs a second check") + "</h3><p>Checked on " + h(ver.checkedOn) + " against:</p><ul>" + srcs + "</ul><p class=\"note\">" + h(ver.todo) + "</p></section>" +
      "<h3>Study notes</h3>" + secs +
      '<p class="note">Elimu24 notes are our own words and do not replace reading the book. Practice questions are written by Elimu24 and are not official KNEC questions.</p>';
    app.root.innerHTML = app.shell("learn", body);
  }

  app.hooks.booksCard = function () {
    return '<button class="row" data-go="books"><span class="ico">📖</span><span><b>Set books</b><small>Literature books for Senior School: plays, novels, poems and more</small></span><em>›</em></button>';
  };
  app.view("books", vBooks);
  app.view("book", vBook);
  loadCloud();
  if (["learn", "home"].indexOf(app.route().v) >= 0) app.render();
})();