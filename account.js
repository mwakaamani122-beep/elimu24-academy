/* Elimu24 student accounts: sign up, log in, online saving, Premium requests and the leaderboard.
   The Firebase library is only downloaded when it is needed. */
(function () {
  "use strict";
  var E = window.ELIMU, app = E.app, C = E.ELIMU_CONFIG || window.ELIMU_CONFIG, S = app.S, h = app.h, toast = app.toast;
  var CFG = window.ELIMU_FIREBASE, ROOT = C.dbRoot;
  var SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
  var sdkP = null, ready = false, busy = false, lastPush = "", timer = null, syncMsg = "", watching = null, board = null;

  /* ---- Firebase library loader (shared with admin.js) ---- */
  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function sdk() {
    if (sdkP) return sdkP;
    sdkP = loadScript(SDK + "firebase-app-compat.js").then(function () { return loadScript(SDK + "firebase-auth-compat.js"); })
      .then(function () { return loadScript(SDK + "firebase-database-compat.js"); })
      .then(function () { return window.firebase; })
      .catch(function (e) { sdkP = null; throw e; });
    return sdkP;
  }
  E.cloud = { sdk: sdk };
  function fb() { return firebase.apps.filter(function (a) { return a.name === "[DEFAULT]"; })[0] || firebase.initializeApp(CFG); }
  function db() { return fb().database(); }
  function auth() { return fb().auth(); }
  function me() { return S.uid ? db().ref(ROOT + "/users/" + S.uid) : null; }

  /* ---- sync ---- */
  function payload() {
    return { name: S.name || "Student", classId: S.classId || "", points: S.points, cents: S.cents, streak: S.streak, lastDay: S.lastDay || "",
      freeUsed: S.freeUsed || 0, freeDay: S.freeDay || "", answered: S.answered, correct: S.correct, email: S.email || "", solved: S.solved };
  }
  function push(now) {
    if (!ready || !S.uid || !S.name) return Promise.resolve();
    var p = payload(), j = JSON.stringify(p);
    if (j === lastPush) return Promise.resolve();
    var ref = me();
    return Promise.all([ref.update(p), db().ref(ROOT + "/leaderboard/" + S.uid).set({ name: S.name, points: S.points })]).then(function () {
      lastPush = j; syncMsg = "Saved online ✓";
    }).catch(function (e) { syncMsg = "Could not save online yet"; if (window.console) console.warn("sync", e && e.code); });
  }
  function schedule() {
    if (!ready || !S.uid) return;
    clearTimeout(timer); timer = setTimeout(function () { push(); }, 3000);
  }
  function merge(c) {
    if (!c) return;
    ["points", "cents", "answered", "correct"].forEach(function (k) { S[k] = Math.max(S[k] || 0, c[k] || 0); });
    if ((c.lastDay || "") > (S.lastDay || "")) { S.streak = c.streak || 0; S.lastDay = c.lastDay; } else S.streak = Math.max(S.streak || 0, (c.lastDay === S.lastDay ? c.streak : 0) || 0);
    if ((c.freeDay || "") > (S.freeDay || "")) { S.freeUsed = c.freeUsed || 0; S.freeDay = c.freeDay; }
    else if ((c.freeDay || "") === (S.freeDay || "")) S.freeUsed = Math.max(S.freeUsed || 0, c.freeUsed || 0);
    Object.keys(c.solved || {}).forEach(function (k) { S.solved[k] = 1; });
    if (c.classId && !S.classId) S.classId = c.classId;
    if (c.name && !S.name) S.name = c.name;
  }
  function watchPremium() {
    var ref = me().child("premiumUntil"), gref = me().child("homeClass");
    if (watching) { watching.off(); if (watching.g) watching.g.off(); }
    watching = ref; ref.g = gref;
    gref.on("value", function (s) {
      var v = s.val();
      if (v && v !== S.homeClass) { S.homeClass = v; if (!S.classId || ready) S.classId = v; localSave(); app.render(); }
    }, function () {});
    ref.on("value", function (s) {
      var v = s.val() || 0;
      if (v !== S.premiumUntil) {
        var gained = v > Date.now() && v > S.premiumUntil;
        S.premiumUntil = v; localSave();
        if (gained) toast("Premium unlocked! 🎉");
        app.render();
      }
    }, function () {});
  }
  function localSave() { try { localStorage.setItem("elimu24_v1", JSON.stringify(S)); } catch (e) {} }

  function onUser(u) {
    ready = false; lastPush = "";
    if (!u) { if (watching) { watching.off(); if (watching.g) watching.g.off(); watching = null; } return; }
    S.uid = u.uid; S.email = u.email || ""; localSave();
    db().ref(ROOT + "/users/" + u.uid).once("value").then(function (s) {
      var cv = s.val() || {};
      merge(cv);
      S.premiumUntil = cv.premiumUntil || 0;
      var setHome = null;
      if (cv.homeClass) { S.homeClass = cv.homeClass; if (!S.classId) S.classId = cv.homeClass; }
      else if (S.homeClass || S.classId) { S.homeClass = S.homeClass || S.classId; setHome = S.homeClass; }
      localSave(); ready = true;
      watchPremium();
      return (setHome ? me().child("homeClass").set(setHome).catch(function () {}) : Promise.resolve()).then(function () { return push(); });
    }).then(function () {
      var r = app.route().v;
      if (r === "login" || r === "welcome") app.go(S.classId ? "home" : "welcome"); else app.render();
    }).catch(function () { syncMsg = "Offline: will save later"; ready = false; });
  }
  var listening = false;
  function listen() { if (listening) return; listening = true; auth().onAuthStateChanged(onUser); }
  function start() {
    if (!app.fbOn()) return;
    sdk().then(listen).catch(function () {});
  }

  app.hooks.onSave = schedule;
  app.hooks.onReset = function () { if (S.uid && window.firebase && firebase.apps.length) auth().signOut().catch(function () {}); };

  function niceError(e) {
    var c = (e && e.code) || "";
    var m = { "auth/email-already-in-use": "That email already has an account. Tap Log in.", "auth/invalid-email": "That email does not look right.",
      "auth/weak-password": "Password must have at least 6 characters.", "auth/user-not-found": "No account with that email.",
      "auth/wrong-password": "Wrong email or password.", "auth/invalid-credential": "Wrong email or password.", "auth/invalid-login-credentials": "Wrong email or password.",
      "auth/too-many-requests": "Too many tries. Wait a few minutes.", "auth/network-request-failed": "No internet. Try again.", "auth/operation-not-allowed": "Email sign-in is not turned on in Firebase." };
    return m[c] || "Something went wrong (" + (c || "error") + ").";
  }

  /* ---- screens ---- */
  function vLogin() {
    var r = app.route(), up = r.mode === "up";
    var body = '<main class="wrap"><button class="back" data-go="' + (S.classId ? "profile" : "welcome") + '">‹ Back</button><section class="card"><h2>' + (up ? "Create your account" : "Log in") + "</h2>" +
      (app.fbOn() ? "" : "<p>Online accounts are not set up yet.</p>") +
      (up ? '<label class="field">Your name<input id="ac-name" maxlength="24" autocomplete="name" value="' + h(S.name) + '"></label>' : "") +
      '<label class="field">Email<input id="ac-mail" type="email" autocomplete="username"></label>' +
      '<label class="field">Password<input id="ac-pass" type="password" autocomplete="' + (up ? "new-password" : "current-password") + '" placeholder="At least 6 characters"></label>' +
      '<button class="btn wide" data-x="auth" data-mode="' + (up ? "up" : "in") + '"' + (busy ? " disabled" : "") + ">" + (busy ? "Please wait…" : up ? "Create account" : "Log in") + "</button>" +
      '<button class="btn ghost wide" data-go="login" data-mode="' + (up ? "in" : "up") + '">' + (up ? "I already have an account" : "Create a new account") + "</button>" +
      (up ? "" : '<button class="back" data-x="forgot">Forgot password?</button>') +
      '<p class="note">Your points and progress are saved online and follow you to any phone.</p></section></main>';
    app.root.innerHTML = app.topbar() + body + app.nav("profile");
  }

  function vPremium() {
    var P = C.premium, r = app.route(), on = app.isPremium(), logged = !!S.uid && ready;
    var body = '<button class="back" data-go="home">‹ Back</button><section class="card"><h2>⭐ Premium</h2>' +
      (r.gate && !on ? '<p class="fb bad">You have used your ' + C.freeQuestions + " free questions. Unlock Premium to continue in every subject and class.</p>" : "") +
      (on ? '<p class="fb good">Premium is active for ' + app.timeLeft(S.premiumUntil) + " more (until " + new Date(S.premiumUntil).toLocaleString() + ").</p>" : "") +
      "<p>Ksh <b>" + P.priceKsh + "</b> unlocks <b>all questions</b> in all subjects and classes for <b>" + P.hours + " hours</b>.</p>";
    if (!S.uid) {
      body += "<p>Create a free account first, so Premium can be switched on for you.</p>" +
        '<button class="btn wide" data-go="login" data-mode="up">Create account</button><button class="btn ghost wide" data-go="login" data-mode="in">Log in</button>';
    } else {
      body += '<ol class="steps"><li>Send Ksh ' + P.priceKsh + " by M-Pesa to <b>" + h(P.mpesaNumber) + "</b> (" + h(P.mpesaName) + ").</li>" +
        "<li>Copy the M-Pesa message you receive.</li><li>Paste it below and tap <b>Activate</b>. Premium opens at once.</li></ol>" +
        '<label class="field">M-Pesa message<textarea id="pay-msg" rows="4" autocomplete="off" placeholder="Paste the whole M-Pesa message here"></textarea></label>' +
        '<button class="btn wide" data-x="pay"' + (logged && !busyPay ? "" : " disabled") + ">" + (busyPay ? "Checking…" : "Activate") + "</button>" +
        (payMsg ? '<p class="fb bad">' + h(payMsg) + "</p>" : "") +
        '<p class="note">Each M-Pesa code can be used only once. Problems? <a target="_blank" rel="noopener" href="https://wa.me/254' + h(String(P.mpesaNumber).replace(/^0/, "")) + '">Message us on WhatsApp</a>.</p>';
    }
    app.root.innerHTML = app.shell("profile", body + "</section>");
  }

  function vBoard() {
    var rows = "";
    if (!S.uid) rows = '<div class="card"><p>Log in to see the top learners.</p><button class="btn wide" data-go="login" data-mode="in">Log in</button></div>';
    else if (!board) {
      rows = '<div class="card"><p>Loading…</p></div>';
      if (ready) sdk().then(function () {
        return db().ref(ROOT + "/leaderboard").orderByChild("points").limitToLast(20).once("value");
      }).then(function (s) {
        var a = []; s.forEach(function (c) { var v = c.val(); a.push({ uid: c.key, name: v.name, points: v.points }); });
        board = a.reverse(); if (app.route().v === "board") app.render();
      }).catch(function () { board = []; if (app.route().v === "board") app.render(); });
    } else rows = board.length ? board.map(function (r, i) {
      return '<div class="row' + (r.uid === S.uid ? " me" : "") + '"><span class="ico">' + (["🥇", "🥈", "🥉"][i] || i + 1) + "</span><span><b>" + h(r.name) + "</b></span><em>⭐ " + r.points + "</em></div>";
    }).join("") : '<div class="card"><p>No scores yet. Be the first!</p></div>';
    app.root.innerHTML = app.shell("board", "<h2>🏆 Top learners</h2>" + rows + (S.uid ? '<button class="btn ghost wide" data-x="boardreload">Refresh</button>' : ""));
  }

  app.hooks.accountCard = function () {
    if (!app.fbOn()) return "";
    if (S.uid) return '<section class="card"><h3>☁️ Account</h3><p>' + h(S.email) + '</p><p class="note">' + h(syncMsg || (ready ? "Saved online ✓" : "Connecting…")) +
      '</p><button class="btn ghost wide" data-x="logout">Log out</button></section>';
    return '<section class="card"><h3>☁️ Account</h3><p>You are using Elimu24 as a guest. Create an account to save your points online and unlock Premium.</p>' +
      '<button class="btn wide" data-go="login" data-mode="up">Create account</button><button class="btn ghost wide" data-go="login" data-mode="in">Log in</button></section>';
  };

  /* ---- actions ---- */
  app.on("auth", function (d) {
    if (busy) return;
    var up = d.mode === "up", mail = document.getElementById("ac-mail").value.trim(), pass = document.getElementById("ac-pass").value;
    if (up) { var n = (document.getElementById("ac-name").value || "").trim(); if (!n) return toast("Type your name."); S.name = n.slice(0, 24); }
    if (!mail || !pass) return toast("Type your email and password.");
    busy = true; app.render();
    sdk().then(function () {
      listen();
      return up ? auth().createUserWithEmailAndPassword(mail, pass) : auth().signInWithEmailAndPassword(mail, pass);
    }).then(function () { busy = false; toast(up ? "Account created 🎉" : "Welcome back!"); if (app.route().v === "login") app.render(); }, function (e) { busy = false; toast(niceError(e)); app.render(); });
  });
  app.on("forgot", function () {
    var mail = (document.getElementById("ac-mail").value || "").trim();
    if (!mail) return toast("Type your email above first.");
    sdk().then(function () { return auth().sendPasswordResetEmail(mail); }).then(function () { toast("Reset link sent. Check your email."); }, function (e) { toast(niceError(e)); });
  });
  app.on("logout", function () {
    if (!confirm("Log out? Your progress stays saved online.")) return;
    push().then(function () { return auth().signOut(); }).then(function () {
      if (watching) { watching.off(); if (watching.g) watching.g.off(); watching = null; }
      ready = false;
      Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, app.def()); localSave();
      app.go("welcome");
    }).catch(function () { toast("Could not log out. Check the internet."); });
  });
  /* ---- reading and checking the pasted M-Pesa message ---- */
  function parseMsg(raw) {
    var t = String(raw || "").replace(/\s+/g, " ").trim(), P = C.premium;
    var c = t.match(/^([A-Z0-9]{10})\s+Confirmed/i);
    if (!c) { if (!P.requireMessage && /^[A-Za-z0-9]{10}$/.test(t)) return { code: t.toUpperCase() }; return null; }
    var a = t.match(/Ksh\.?\s?([\d,]+(?:\.\d{1,2})?)\s+(?:sent to|paid to)\s+(.+?)\s+((?:\+?254|0)\s?[\d ]{8,11}\d)?\s*on\s+(\d{1,2})\/(\d{1,2})\/(\d{2,4})\s+at\s+(\d{1,2}):(\d{2})\s?([AP]M)/i);
    if (!a) return null;
    var h12 = +a[7] % 12 + (/p/i.test(a[9]) ? 12 : 0), yr = +a[6] < 100 ? 2000 + +a[6] : +a[6];
    return { code: c[1].toUpperCase(), amount: parseFloat(a[1].replace(/,/g, "")), to: a[2].replace(/[.\s]+$/, "").toUpperCase().slice(0, 40), toPhone: (a[3] || "").replace(/\D/g, ""),
      ts: Date.UTC(yr, +a[5] - 1, +a[4], h12 - 3, +a[8]) };   // M-Pesa times are Kenya time (UTC+3)
  }
  function problem(p, now) {
    var P = C.premium;
    if (!p.amount) return "";   // code only (only when requireMessage is off)
    if (p.amount < P.priceKsh) return "That payment is less than Ksh " + P.priceKsh + ".";
    var words = String(P.mpesaName).toUpperCase().split(/\s+/), okName = words.every(function (w) { return p.to.indexOf(w) >= 0; });
    var okNum = p.toPhone && p.toPhone.slice(-9) === String(P.mpesaNumber).replace(/\D/g, "").slice(-9);
    if (!okName && !okNum) return "This payment was not sent to " + P.mpesaName + " (" + P.mpesaNumber + ").";
    if (now - p.ts > (P.maxAgeMinutes || 60) * 60000) return "This payment is too old. Only payments made in the last " + (P.maxAgeMinutes || 60) + " minutes can be used.";
    if (p.ts - now > 10 * 60000) return "The date in this message looks wrong.";
    return "";
  }
  var payMsg = "", busyPay = false;
  function say(m) { payMsg = m; busyPay = false; app.render(); }
  app.on("pay", function () {
    var el = document.getElementById("pay-msg"), p = parseMsg(el && el.value);
    if (busyPay) return;
    if (!p) return say("We could not read that message. Paste the whole M-Pesa message you received after paying.");
    if (!ready) return say("Connecting… try again in a moment.");
    busyPay = true; payMsg = ""; app.render();
    var P = C.premium, root = db().ref(ROOT), offset = 0;
    db().ref(".info/serverTimeOffset").once("value").then(function (o) { offset = +o.val() || 0; }, function () {}).then(function () {
      var now = Date.now() + offset, bad = problem(p, now);
      if (bad) return say(bad);
      return root.child("usedCodes/" + p.code).once("value").then(function (u) {
        if (u.val()) return say("That M-Pesa code has already been used.");
        var until = Math.max(now, S.premiumUntil > now ? S.premiumUntil : 0) + P.hours * 3600 * 1000, up = {};
        up["users/" + S.uid + "/premiumUntil"] = until;
        up["users/" + S.uid + "/claimCode"] = p.code;
        up["usedCodes/" + p.code] = { uid: S.uid, at: now, name: S.name || "", email: S.email || "", amount: p.amount || P.priceKsh, to: p.to || "" };
        return root.update(up).then(function () {
          S.premiumUntil = until; localSave(); busyPay = false; payMsg = "";
          toast("Premium unlocked! 🎉" + (p.to ? " Payment to " + p.to + " confirmed." : "")); app.go("premium");
        }, function () { say("Could not activate. That code may already be used, or there is no internet."); });
      }, function () { say("Could not check. Check your internet and try again."); });
    });
  });
  app.on("boardreload", function () { board = null; app.render(); });

  app.view("login", vLogin);
  app.view("premium", vPremium);
  app.view("board", vBoard);
  window.addEventListener("online", function () { if (S.uid && !ready) start(); else schedule(); });
  if (S.uid) start();
})();