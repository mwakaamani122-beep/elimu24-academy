/* Elimu24 admin panel. Open the site with #admin at the end of the link.
   Tabs: Payments (approve Premium), Students (search, give or remove Premium), Videos (lesson videos). */
(function () {
  "use strict";
  var E = window.ELIMU, app = E.app, C = window.ELIMU_CONFIG, h = app.h, toast = app.toast, ROOT = C.dbRoot;
  var A = { tab: "pay", user: null, admin: null, ap: null, loading: false, pays: null, users: null, q: "", cls: "", sid: "", start: false };

  function db() { return A.ap.database(); }
  function ref(p) { return db().ref(ROOT + (p ? "/" + p : "")); }
  function again() { if (app.route().v === "admin") app.render(); }

  function init() {
    A.start = true;
    E.cloud.sdk().then(function () {
      A.ap = firebase.apps.filter(function (a) { return a.name === "admin"; })[0] || firebase.initializeApp(window.ELIMU_FIREBASE, "admin");
      A.ap.auth().onAuthStateChanged(function (u) {
        A.user = u; A.admin = null; A.pays = null; A.users = null;
        if (u) ref("admins/" + u.uid).once("value").then(function (s) { A.admin = s.val() === true; if (A.admin) loadTab(); again(); }).catch(function () { A.admin = false; again(); });
        again();
      });
    }).catch(function () { A.start = false; toast("Could not reach Firebase. Check the internet."); });
  }

  /* ---- data ---- */
  function loadTab() {
    A.loading = true; again();
    var p;
    if (A.tab === "pay") {
      p = ref("payments").once("value").then(function (s) {
        var list = [], v = s.val() || {};
        Object.keys(v).forEach(function (uid) { Object.keys(v[uid]).forEach(function (id) { list.push({ uid: uid, id: id, code: v[uid][id].code, phone: v[uid][id].phone, at: v[uid][id].at }); }); });
        list.sort(function (a, b) { return a.at - b.at; });
        return Promise.all(list.map(function (r) { return ref("users/" + r.uid).once("value").then(function (u) { r.user = u.val() || {}; }); })).then(function () { A.pays = list; });
      });
    } else if (A.tab === "stu") {
      p = ref("users").once("value").then(function (s) {
        var v = s.val() || {}; A.users = Object.keys(v).map(function (k) { var u = v[k]; u.uid = k; return u; });
      });
    } else p = Promise.resolve();
    p.then(function () { A.loading = false; again(); }).catch(function () { A.loading = false; toast("Could not load. Are you an admin?"); again(); });
  }
  function grant(uid, hours, after) {
    return ref("users/" + uid + "/premiumUntil").once("value").then(function (s) {
      var base = Math.max(Date.now(), s.val() || 0), up = {};
      up["users/" + uid + "/premiumUntil"] = hours > 0 ? base + hours * 3600 * 1000 : 0;
      if (after) up["payments/" + after.uid + "/" + after.id] = null;
      return ref("").update(up);
    });
  }

  /* ---- screens ---- */
  function when(ts) { return ts ? new Date(ts).toLocaleString() : ""; }
  function tabs() {
    function t(k, l) { return '<button class="pill' + (A.tab === k ? " on" : "") + '" data-x="admtab" data-t="' + k + '">' + l + "</button>"; }
    return '<div class="pills">' + t("pay", "💳 Payments") + t("stu", "👩‍🎓 Students") + t("vid", "🎬 Videos") + "</div>";
  }
  function payTab() {
    if (A.loading || !A.pays) return '<div class="card"><p>Loading…</p></div>';
    if (!A.pays.length) return '<div class="card"><p>No payment requests waiting. 🎉</p></div><button class="btn ghost wide" data-x="admreload">Refresh</button>';
    return A.pays.map(function (r, i) {
      return '<div class="card"><b>' + h(r.user.name || "(no name)") + "</b><p>" + h(r.user.email || "") + "</p><p>M-Pesa code: <b>" + h(r.code) + "</b><br>Phone: " + h(r.phone) +
        "<br>Sent: " + h(when(r.at)) + '</p><button class="btn" data-x="admok" data-i="' + i + '">Approve ' + C.premium.hours + 'h</button><button class="btn danger" data-x="admno" data-i="' + i + '">Reject</button></div>';
    }).join("") + '<button class="btn ghost wide" data-x="admreload">Refresh</button>';
  }
  function stuTab() {
    if (A.loading || !A.users) return '<div class="card"><p>Loading…</p></div>';
    var q = A.q.toLowerCase(), list = A.users.filter(function (u) { return !q || (u.name || "").toLowerCase().indexOf(q) >= 0 || (u.email || "").toLowerCase().indexOf(q) >= 0; });
    list.sort(function (a, b) { return (b.points || 0) - (a.points || 0); });
    var rows = list.slice(0, 30).map(function (u) {
      var on = (u.premiumUntil || 0) > Date.now();
      return '<div class="card"><b>' + h(u.name || "(no name)") + "</b> · " + h(u.classId || "") + "<p>" + h(u.email || "") + "</p><p>⭐ " + (u.points || 0) + " · " + h(app.ksh(u.cents || 0)) +
        " · " + (on ? "Premium until " + h(when(u.premiumUntil)) : "Free") + '</p><button class="btn" data-x="admgive" data-u="' + h(u.uid) + '">+' + C.premium.hours + 'h Premium</button>' +
        (on ? '<button class="btn danger" data-x="admtake" data-u="' + h(u.uid) + '">Remove</button>' : "") + "</div>";
    }).join("");
    return '<label class="field">Search name or email<input id="adm-q" value="' + h(A.q) + '"></label><button class="btn wide" data-x="admsearch">Search</button>' +
      "<p>" + A.users.length + " students" + (list.length > 30 ? " (showing the top 30 matches)" : "") + "</p>" + (rows || '<div class="card"><p>No match.</p></div>');
  }
  function vidTab() {
    var classes = E.classes.filter(function (c) { return E.hasContent(c.id); });
    if (!A.cls || !E.hasContent(A.cls)) A.cls = classes[0] ? classes[0].id : "";
    var subs = A.cls ? E.content[A.cls].subjects : [];
    if (!subs.some(function (s) { return s.id === A.sid; })) A.sid = subs[0] ? subs[0].id : "";
    var sub = app.getSubject(A.cls, A.sid), rows = "";
    if (sub) rows = (sub.lessons || []).map(function (l, i) {
      var cur = (E.videos && E.videos[A.cls + "|" + A.sid + "|" + i]) || l.video || "";
      return '<div class="card"><b>' + (i + 1) + ". " + h(l.title) + '</b><input class="vin" id="adm-v-' + i + '" placeholder="Paste YouTube link" value="' + h(cur) + '">' +
        '<button class="btn" data-x="admvsave" data-i="' + i + '">Save</button><button class="btn ghost" data-x="admvdel" data-i="' + i + '">Remove video</button></div>';
    }).join("") || '<div class="card"><p>This subject has no lessons yet.</p></div>';
    return '<label class="field">Class<select id="adm-class">' + classes.map(function (c) { return '<option value="' + c.id + '"' + (c.id === A.cls ? " selected" : "") + ">" + h(c.name) + "</option>"; }).join("") + "</select></label>" +
      '<label class="field">Subject<select id="adm-sub">' + subs.map(function (s) { return '<option value="' + s.id + '"' + (s.id === A.sid ? " selected" : "") + ">" + h(s.name) + "</option>"; }).join("") + "</select></label>" + rows;
  }
  function vAdmin() {
    var body = "<h2>🛠 Admin</h2>";
    if (!app.fbOn()) body += '<div class="card"><p>Firebase is not set up yet. Fill in <b>firebase-config.js</b> first.</p></div>';
    else if (!A.ap) { if (!A.start) init(); body += '<div class="card"><p>Loading…</p></div>'; }
    else if (!A.user) {
      body += '<div class="card"><label class="field">Admin email<input id="adm-mail" type="email" autocomplete="username"></label>' +
        '<label class="field">Password<input id="adm-pass" type="password" autocomplete="current-password"></label><button class="btn wide" data-x="admlogin">Sign in</button></div>';
    } else if (A.admin === null) body += '<div class="card"><p>Checking your access…</p></div>';
    else if (!A.admin) {
      body += '<div class="card"><p>Signed in as <b>' + h(A.user.email) + "</b>, but this account is not an admin yet.</p><p>In Firebase console, open Realtime Database and add this: <b>" +
        h(ROOT) + "/admins/" + h(A.user.uid) + '</b> with the value <b>true</b>.</p><button class="btn ghost wide" data-x="admlogout">Sign out</button></div>';
    } else {
      body += "<p>Signed in as <b>" + h(A.user.email) + '</b> <button class="back" data-x="admlogout">Sign out</button></p>' + tabs() + (A.tab === "pay" ? payTab() : A.tab === "stu" ? stuTab() : vidTab());
    }
    app.root.innerHTML = app.topbar() + '<main class="wrap">' + body + "</main>" + app.nav("profile");
  }

  /* ---- actions ---- */
  app.on("admlogin", function () {
    var m = document.getElementById("adm-mail").value.trim(), p = document.getElementById("adm-pass").value;
    if (!m || !p) return toast("Type email and password.");
    A.ap.auth().signInWithEmailAndPassword(m, p).catch(function (e) { toast("Sign-in failed: " + (e.code || e.message)); });
  });
  app.on("admlogout", function () { A.ap.auth().signOut(); });
  app.on("admtab", function (d) { A.tab = d.t; if (d.t === "vid") again(); else loadTab(); });
  app.on("admreload", loadTab);
  app.on("admsearch", function () { A.q = (document.getElementById("adm-q").value || "").trim(); again(); });
  app.on("admok", function (d) {
    var r = A.pays[+d.i]; if (!r) return;
    grant(r.uid, C.premium.hours, r).then(function () { toast("Approved ✓"); loadTab(); }).catch(function () { toast("Not saved. Are you an admin?"); });
  });
  app.on("admno", function (d) {
    var r = A.pays[+d.i]; if (!r || !confirm("Reject this request?")) return;
    ref("payments/" + r.uid + "/" + r.id).remove().then(function () { toast("Rejected"); loadTab(); }).catch(function () { toast("Not saved."); });
  });
  app.on("admgive", function (d) {
    grant(d.u, C.premium.hours).then(function () { toast("Premium added ✓"); loadTab(); }).catch(function () { toast("Not saved. Are you an admin?"); });
  });
  app.on("admtake", function (d) {
    if (!confirm("Remove Premium from this student?")) return;
    grant(d.u, 0).then(function () { toast("Premium removed"); loadTab(); }).catch(function () { toast("Not saved."); });
  });
  app.on("admvsave", function (d) {
    var i = +d.i, id = app.youtubeId(document.getElementById("adm-v-" + i).value.trim());
    if (!id) return toast("That is not a valid YouTube link.");
    var url = "https://youtu.be/" + id;
    ref("videos/" + app.ckey(A.cls, A.sid, i)).set(url).then(function () { E.videos = E.videos || {}; E.videos[A.cls + "|" + A.sid + "|" + i] = url; toast("Saved ✓"); again(); })
      .catch(function () { toast("Not saved. Are you an admin?"); });
  });
  app.on("admvdel", function (d) {
    var i = +d.i;
    ref("videos/" + app.ckey(A.cls, A.sid, i)).remove().then(function () { delete (E.videos || {})[A.cls + "|" + A.sid + "|" + i]; toast("Removed"); again(); })
      .catch(function () { toast("Not removed. Are you an admin?"); });
  });
  app.on("change:adm-class", function (el) { A.cls = el.value; A.sid = ""; again(); });
  app.on("change:adm-sub", function (el) { A.sid = el.value; again(); });

  app.view("admin", vAdmin);
})();