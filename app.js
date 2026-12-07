/* Elimu24 engine. Content comes from content/*.js via ELIMU.addContent(). Settings come from config.js. */
(function () {
  "use strict";
  var E = window.ELIMU, C = window.ELIMU_CONFIG;
  var KEY = "elimu24_v1";
  var $app = document.getElementById("app");

  /* ---------- state (local only; see README: real points/payments need a backend) ---------- */
  function def() {
    return { name: "", classId: "", points: 0, cents: 0, solved: {}, streak: 0, lastDay: "",
      premiumUntil: 0, correct: 0, answered: 0, requests: [] };
  }
  function load() {
    try { return Object.assign(def(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return def(); }
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- helpers ---------- */
  function h(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function ksh(c) { return "Ksh " + (c / 100).toFixed(2); }
  function level() { return Math.floor(S.points / 100) + 1; }
  function isPremium() { return S.premiumUntil > Date.now(); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function getSubject(cid, sid) {
    var c = E.content[cid]; if (!c) return null;
    for (var i = 0; i < c.subjects.length; i++) if (c.subjects[i].id === sid) return c.subjects[i];
    return null;
  }
  function solvedCount(cid, sub) {
    var n = 0; for (var i = 0; i < sub.quiz.length; i++) if (S.solved[cid + "|" + sub.id + "|" + i]) n++; return n;
  }
  function lessonVideo(cid, sid, i, l) {
    return (l && l.video) || (E.videos && E.videos[cid + "|" + sid + "|" + i]) || "";
  }
  function youtubeId(v) {
    if (!v) return "";
    var m = String(v).match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(v) ? v : "";
  }
  function touchStreak() {
    var t = today();
    if (S.lastDay === t) return;
    var y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.streak = S.lastDay === y ? S.streak + 1 : 1;
    S.lastDay = t;
  }

  /* ---------- layout ---------- */
  var route = { v: "home" };
  var Q = null;

  function go(v, p) { route = Object.assign({ v: v }, p || {}); render(); window.scrollTo(0, 0); }

  function topbar() {
    return '<header class="top"><div class="brand" data-go="home"><span class="logo">E</span><b>Elimu<span>24</span></b></div>' +
      '<div class="chips"><span class="chip">🔥 ' + S.streak + '</span><span class="chip">⭐ ' + S.points + '</span></div></header>';
  }
  function nav(active) {
    function b(v, ic, t) { return '<button class="' + (active === v ? "on" : "") + '" data-go="' + v + '"><i>' + ic + "</i>" + t + "</button>"; }
    return '<nav class="bottom">' + b("home", "🏠", "Home") + b("learn", "📚", "Learn") + b("profile", "👤", "Me") + "</nav>";
  }
  function shell(active, body) { return topbar() + '<main class="wrap">' + body + "</main>" + nav(active); }

  /* ---------- screens ---------- */
  function vWelcome() {
    var groups = E.levels.map(function (l) {
      return '<h3 class="lvl">' + h(l.name) + '</h3><div class="grid">' + l.classes.map(function (c) {
        var has = E.hasContent(c.id);
        return '<button class="cls ' + (has ? "" : "soon") + '" data-pick="' + c.id + '">' + h(c.name) +
          (has ? "" : "<small>Coming soon</small>") + "</button>";
      }).join("") + "</div>";
    }).join("");
    $app.innerHTML = '<main class="wrap welcome"><div class="hero"><div class="logo big">E</div><h1>Elimu<span>24</span></h1>' +
      "<p>Academy · Learn, play quizzes, earn points.</p></div>" +
      '<label class="field">Your name<input id="nm" maxlength="24" placeholder="e.g. Amina" value="' + h(S.name) + '"></label>' +
      "<h2>Choose your class</h2>" + groups + "</main>";
  }

  function vHome() {
    var cls = E.classById(S.classId), has = cls && E.hasContent(cls.id);
    var subs = has ? E.content[cls.id].subjects : [];
    var cards = subs.map(function (s) {
      var done = solvedCount(cls.id, s), tot = s.quiz.length, pct = tot ? Math.round(done * 100 / tot) : 0;
      return '<button class="sub" data-go="subject" data-sid="' + h(s.id) + '"><span class="ico">' + h(s.icon) + "</span><b>" + h(s.name) +
        '</b><small>' + done + "/" + tot + ' done</small><div class="bar"><i style="width:' + pct + '%"></i></div></button>';
    }).join("");
    var body = '<section class="card hi"><div><h2>Hi ' + h(S.name || "friend") + " 👋</h2><p>" + h(cls ? cls.name : "") +
      " · Level " + level() + '</p></div><button class="btn ghost" data-go="classes">Change class</button></section>' +
      (has ? '<h2>Pick a subject</h2><div class="grid subs">' + cards + "</div>"
        : '<div class="card empty"><h3>Content for ' + h(cls ? cls.name : "this class") + " is coming soon 🚧</h3><p>Pick another class for now.</p></div>");
    $app.innerHTML = shell("home", body);
  }

  function vClasses() {
    var groups = E.levels.map(function (l) {
      return '<h3 class="lvl">' + h(l.name) + '</h3><div class="grid">' + l.classes.map(function (c) {
        var has = E.hasContent(c.id);
        return '<button class="cls ' + (c.id === S.classId ? "cur " : "") + (has ? "" : "soon") + '" data-pick="' + c.id + '" data-keep="1">' + h(c.name) +
          (has ? "" : "<small>Coming soon</small>") + "</button>";
      }).join("") + "</div>";
    }).join("");
    $app.innerHTML = shell("learn", "<h2>All classes</h2>" + groups);
  }

  function vLearn() {
    var cls = E.classById(S.classId);
    if (!cls || !E.hasContent(cls.id)) return vClasses();
    var subs = E.content[cls.id].subjects;
    var rows = subs.map(function (s) {
      return '<button class="row" data-go="subject" data-sid="' + h(s.id) + '"><span class="ico">' + h(s.icon) + "</span><span><b>" + h(s.name) +
        "</b><small>" + h(s.desc || "") + '</small></span><em>›</em></button>';
    }).join("");
    $app.innerHTML = shell("learn", "<h2>" + h(cls.name) + " subjects</h2>" + rows +
      '<button class="btn ghost wide" data-go="classes">Browse other classes</button>');
  }

  function vSubject() {
    var cid = S.classId, sub = getSubject(cid, route.sid);
    if (!sub) return go("home");
    var free = Math.min(C.freeQuestions, sub.quiz.length), locked = sub.quiz.length - free;
    var lessons = (sub.lessons || []).map(function (l, i) {
      return '<button class="row" data-go="lesson" data-sid="' + h(sub.id) + '" data-i="' + i + '"><span class="ico">' + (lessonVideo(S.classId, sub.id, i, l) ? "🎬" : "📖") +
        "</span><span><b>" + h(l.title) + "</b></span><em>›</em></button>";
    }).join("");
    var topics = (sub.topics || []).map(function (t) { return '<span class="tag">' + h(t) + "</span>"; }).join("");
    var body = '<button class="back" data-go="home">‹ Back</button><section class="card subhead"><span class="ico big">' + h(sub.icon) + "</span><div><h2>" + h(sub.name) +
      "</h2><p>" + h(sub.desc || "") + "</p></div></section>" +
      '<section class="card"><h3>Quiz time 🎯</h3><p>' + sub.quiz.length + " questions · " + free + " free" +
      (locked > 0 ? " · " + locked + " Premium 🔒" : "") + "</p>" +
      '<button class="btn" data-quiz="' + h(sub.id) + '">Start quiz</button> ' +
      (locked > 0 && !isPremium() ? '<button class="btn ghost" data-go="premium">Unlock Premium</button>' : "") + "</section>" +
      (topics ? '<h3>Topics</h3><div class="tags">' + topics + "</div>" : "") +
      "<h3>Lessons</h3>" + (lessons || '<div class="card empty"><p>Lessons for this subject are coming soon. Quizzes are ready now!</p></div>');
    $app.innerHTML = shell("learn", body);
  }

  function vLesson() {
    var sub = getSubject(S.classId, route.sid), l = sub && sub.lessons[route.i];
    if (!l) return go("home");
    var yt = youtubeId(lessonVideo(S.classId, sub.id, route.i, l));
    var video = yt ? '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + yt +
      '" title="' + h(l.title) + '" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' : "";
    var paras = String(l.body || "").split(/\n\s*\n/).map(function (p) { return "<p>" + h(p).replace(/\n/g, "<br>") + "</p>"; }).join("");
    $app.innerHTML = shell("learn", '<button class="back" data-go="subject" data-sid="' + h(sub.id) + '">‹ Back</button><article class="card lesson"><h2>' +
      h(l.title) + "</h2>" + video + paras + (sub.lessons[route.i + 1]
      ? '<button class="btn" data-go="lesson" data-sid="' + h(sub.id) + '" data-i="' + (route.i + 1) + '">Next lesson ›</button>' : "") +
      '<button class="btn ghost" data-quiz="' + h(sub.id) + '">Practise with a quiz</button></article>');
  }

  /* ---------- quiz ---------- */
  function startQuiz(sid) {
    var cid = S.classId, sub = getSubject(cid, sid); if (!sub) return;
    var free = Math.min(C.freeQuestions, sub.quiz.length);
    var limit = isPremium() ? sub.quiz.length : free;
    var pool = [];
    for (var i = 0; i < limit; i++) pool.push(i);
    // unanswered-correctly questions first, then the rest
    var fresh = shuffle(pool.filter(function (i) { return !S.solved[cid + "|" + sid + "|" + i]; }));
    var old = shuffle(pool.filter(function (i) { return S.solved[cid + "|" + sid + "|" + i]; }));
    var pick = fresh.concat(old).slice(0, C.sessionLength);
    if (!pick.length) return toast("No questions available.");
    Q = {
      cid: cid, sid: sid, i: 0, score: 0, pts: 0, cents: 0, answered: false, sub: sub,
      items: pick.map(function (idx) {
        var t = sub.quiz[idx], correct = t[1][t[2]];
        return { idx: idx, q: t[0], opts: shuffle(t[1]), correct: correct };
      }),
      lockedLeft: sub.quiz.length - limit
    };
    go("quiz");
  }

  function vQuiz() {
    if (!Q) return go("home");
    if (Q.i >= Q.items.length) return vResult();
    var it = Q.items[Q.i], pct = Math.round(Q.i * 100 / Q.items.length);
    var opts = it.opts.map(function (o, k) {
      return '<button class="opt" data-opt="' + k + '"><span class="L">' + "ABCDEFGH"[k] + "</span>" + h(o) + "</button>";
    }).join("");
    $app.innerHTML = topbar() + '<main class="wrap quiz"><div class="qtop"><button class="back" data-go="subject" data-sid="' + h(Q.sid) + '">✕ Quit</button><span>' +
      (Q.i + 1) + " / " + Q.items.length + '</span></div><div class="bar big"><i style="width:' + pct + '%"></i></div>' +
      '<div class="card qcard"><h2>' + h(it.q) + '</h2><div class="opts">' + opts + '</div><div id="fb"></div></div></main>';
  }

  function answer(k) {
    if (!Q || Q.answered) return;
    var it = Q.items[Q.i], ok = it.opts[k] === it.correct, key = Q.cid + "|" + Q.sid + "|" + it.idx;
    Q.answered = true; touchStreak(); S.answered++;
    var msg = "";
    if (ok) {
      Q.score++; S.correct++;
      if (!S.solved[key]) {
        S.solved[key] = 1; S.points += C.pointsPerCorrect; S.cents += C.centsPerCorrect;
        Q.pts += C.pointsPerCorrect; Q.cents += C.centsPerCorrect;
        msg = "🎉 Correct! +" + C.pointsPerCorrect + " points";
      } else msg = "✅ Correct! (already earned points here)";
    } else msg = "❌ Not quite. Correct answer: <b>" + h(it.correct) + "</b>";
    save();
    var btns = document.querySelectorAll(".opt");
    btns.forEach(function (b, n) {
      b.disabled = true;
      if (it.opts[n] === it.correct) b.classList.add("right");
      else if (n === k) b.classList.add("wrong");
    });
    var last = Q.i === Q.items.length - 1;
    document.getElementById("fb").innerHTML = '<p class="fb ' + (ok ? "good" : "bad") + '">' + msg + '</p><button class="btn wide" data-next="1">' + (last ? "See results" : "Next ›") + "</button>";
    document.querySelector(".chips").innerHTML = '<span class="chip">🔥 ' + S.streak + '</span><span class="chip">⭐ ' + S.points + "</span>";
  }

  function vResult() {
    var n = Q.items.length, stars = Q.score / n >= 0.8 ? 3 : Q.score / n >= 0.5 ? 2 : Q.score ? 1 : 0;
    var more = Q.lockedLeft > 0 && !isPremium()
      ? '<div class="lock">🔒 ' + Q.lockedLeft + ' more questions are Premium.<br><button class="btn" data-go="premium">Unlock Premium</button></div>' : "";
    $app.innerHTML = topbar() + '<main class="wrap center"><div class="card result"><div class="stars">' +
      [1, 2, 3].map(function (s) { return s <= stars ? "⭐" : "☆"; }).join("") + "</div><h2>" + Q.score + " / " + n + " correct</h2><p>You earned <b>" + Q.pts +
      " points</b> (" + ksh(Q.cents) + ")</p>" + more +
      '<button class="btn wide" data-quiz="' + h(Q.sid) + '">Play again</button><button class="btn ghost wide" data-go="subject" data-sid="' + h(Q.sid) + '">Back to subject</button></div></main>' + nav("learn");
  }

  /* ---------- premium & profile ---------- */
  function vPremium() {
    var P = C.premium, on = isPremium();
    var codes = (P.codeHashes && P.codeHashes.length);
    var body = '<button class="back" data-go="home">‹ Back</button><section class="card"><h2>⭐ Premium</h2>' +
      (on ? '<p class="fb good">Premium is active until ' + new Date(S.premiumUntil).toLocaleString() + "</p>" : "") +
      "<p>Unlock every question for " + P.hours + " hours for only <b>Ksh " + P.priceKsh + "</b>.</p><ol class=\"steps\"><li>Send Ksh " + P.priceKsh +
      " by M-Pesa to <b>" + h(P.mpesaNumber) + "</b> (" + h(P.mpesaName) + ").</li><li>Send the M-Pesa message to us on WhatsApp.</li><li>We reply with a code. Type it below.</li></ol>" +
      '<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/254' + h(String(P.mpesaNumber).replace(/^0/, "")) + "?text=" +
      encodeURIComponent("Hello, I paid Ksh " + P.priceKsh + " for Elimu24 Premium. Name: " + (S.name || "") + ". M-Pesa message: ") + '">Send on WhatsApp</a>' +
      '<label class="field">Premium code<input id="code" autocomplete="off" placeholder="Enter code"></label><button class="btn wide" data-code="1">Unlock</button>' +
      (codes ? "" : '<p class="note">No codes have been set up yet (see README, step "Premium codes").</p>') + "</section>";
    $app.innerHTML = shell("profile", body);
  }

  function sha256(s) {
    var enc = new TextEncoder().encode(s);
    return crypto.subtle.digest("SHA-256", enc).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    });
  }
  function tryCode() {
    var v = (document.getElementById("code").value || "").trim().toUpperCase();
    var list = C.premium.codeHashes || [];
    if (!v) return toast("Type your code first.");
    if (!window.crypto || !crypto.subtle) return toast("Open the app over HTTPS to use codes.");
    sha256(v).then(function (hx) {
      if (list.indexOf(hx) >= 0) {
        S.premiumUntil = Date.now() + C.premium.hours * 3600 * 1000; save();
        toast("Premium unlocked! 🎉"); go("premium");
      } else toast("That code is not valid.");
    });
  }

  function vProfile() {
    var cls = E.classById(S.classId), acc = S.answered ? Math.round(S.correct * 100 / S.answered) : 0;
    var can = S.cents >= C.minWithdrawCents;
    var fb = window.ELIMU_FIREBASE, demo = !fb || /YOUR_/.test(fb.apiKey || "YOUR_");
    var body = '<section class="card prof"><div class="avatar">' + h((S.name || "?").charAt(0).toUpperCase()) + "</div><div><h2>" + h(S.name || "Student") +
      "</h2><p>" + h(cls ? cls.name : "") + " · Level " + level() + "</p></div></section>" +
      '<div class="stats"><div><b>⭐ ' + S.points + "</b><small>Points</small></div><div><b>🔥 " + S.streak + "</b><small>Day streak</small></div><div><b>" + acc + "%</b><small>Accuracy</small></div></div>" +
      '<section class="card"><h3>💰 Earnings</h3><p class="big">' + ksh(S.cents) + "</p><p>Minimum to withdraw: " + ksh(C.minWithdrawCents) + ". Withdrawals are checked and paid by hand.</p>" +
      '<button class="btn wide" data-withdraw="1" ' + (can ? "" : "disabled") + ">Request withdrawal</button></section>" +
      '<section class="card"><h3>⭐ Premium</h3><p>' + (isPremium() ? "Active" : "Not active") + '</p><button class="btn ghost wide" data-go="premium">Open Premium</button></section>' +
      '<section class="card"><h3>Settings</h3><label class="field">Name<input id="nm2" maxlength="24" value="' + h(S.name) + '"></label>' +
      '<button class="btn ghost wide" data-savename="1">Save name</button><button class="btn ghost wide" data-go="classes">Change class</button>' +
      '<button class="btn danger wide" data-reset="1">Reset my progress</button>' +
      '<p class="note">' + (demo ? "Demo mode: your progress is saved on this phone only." : "Firebase settings are saved. Online sign-in and sync come in the next update; progress is still stored on this phone.") + "</p></section>";
    $app.innerHTML = shell("profile", body);
  }

  function withdraw() {
    if (S.cents < C.minWithdrawCents) return;
    var amt = S.cents, num = String(C.premium.mpesaNumber).replace(/^0/, "");
    S.requests.push({ at: Date.now(), cents: amt }); save();
    window.open("https://wa.me/254" + num + "?text=" + encodeURIComponent("Elimu24 withdrawal request: " + (S.name || "") + ", " + ksh(amt) + ", points " + S.points + "."), "_blank");
    toast("Request prepared. Send it on WhatsApp.");
  }

  /* ---------- router & events ---------- */
  function render() {
    var v = route.v;
    if (!S.classId && v !== "welcome") { route = { v: "welcome" }; v = "welcome"; }
    ({ welcome: vWelcome, home: vHome, learn: vLearn, classes: vClasses, subject: vSubject, lesson: vLesson,
       quiz: vQuiz, premium: vPremium, profile: vProfile }[v] || vHome)();
  }

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-pick],[data-go],[data-quiz],[data-opt],[data-next],[data-code],[data-withdraw],[data-savename],[data-reset]");
    if (!el) return;
    var d = el.dataset;
    if (d.pick) {
      var nmEl = document.getElementById("nm");
      if (nmEl) { S.name = nmEl.value.trim(); }
      if (!E.hasContent(d.pick)) { toast("This class is coming soon. Pick another for now."); if (!S.classId) return; return; }
      if (!S.name && !d.keep) { toast("Please type your name first."); return; }
      S.classId = d.pick; save(); return go("home");
    }
    if (d.quiz) return startQuiz(d.quiz);
    if (d.opt !== undefined) return answer(+d.opt);
    if (d.next) { Q.i++; Q.answered = false; return render(); }
    if (d.code) return tryCode();
    if (d.withdraw) return withdraw();
    if (d.savename) { S.name = (document.getElementById("nm2").value || "").trim(); save(); toast("Saved"); return render(); }
    if (d.reset) { if (confirm("Delete all your points and progress on this phone?")) { S = def(); save(); route = { v: "welcome" }; render(); } return; }
    if (d.go) {
      var v = d.go;
      if (v === "classes") return go("classes");
      return go(v, { sid: d.sid, i: d.i !== undefined ? +d.i : undefined });
    }
  });

  /* ---------- start ---------- */
  render();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
  var deferred;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    var b = document.getElementById("install"); b.hidden = false;
    b.onclick = function () { deferred.prompt(); b.hidden = true; };
  });
})();