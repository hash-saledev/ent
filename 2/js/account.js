(function () {
  "use strict";

  window.Pages = window.Pages || {};

  var listingTab = "all";
  var activeThreadId = null;

  function esc(s) { return UI.esc(s); }
  function t(k, v) { return I18N.t(k, v); }
  function icon(n, c) { return UI.icon(n, c); }

  function param(name) {
    var cur = window.Router && Router.current ? Router.current() : null;
    return cur && cur.params ? cur.params[name] : "";
  }

  function accountShell(user, active, inner) {
    var unread = Store.getThreads(Vehicles.uid()).filter(function (x) { return x.unread; }).length;
    var nav = [
      ["#/dashboard", "dashboard", t("nav.dashboard"), "dashboard"],
      ["#/my-listings", "car", t("nav.myListings"), "my-listings"],
      ["#/sell", "plus", t("header.sell"), "sell"],
      ["#/favorites", "heart", t("nav.favorites"), "favorites"],
      ["#/messages", "message", t("nav.messages"), "messages"],
      ["#/profile", "settings", t("nav.profile"), "profile"]
    ];
    return '' +
      '<section class="section" style="padding-top:clamp(26px,4vw,42px)">' +
        '<div class="container">' +
          '<div class="account-layout">' +
            '<aside class="account-side">' +
              '<div class="account-profile">' +
                UI.avatar(user, "avatar-lg") +
                "<strong>" + esc(user.name) + "</strong>" +
                "<span>" + esc(user.email) + "</span>" +
              "</div>" +
              '<nav class="account-nav" aria-label="' + esc(t("header.account")) + '">' +
                nav.map(function (n) {
                  var badge = "";
                  if (n[3] === "messages" && unread) badge = '<span class="badge badge-blue">' + unread + "</span>";
                  return '<a href="' + n[0] + '" class="' + (active === n[3] ? "active" : "") + '">' + icon(n[1]) + "<span>" + esc(n[2]) + "</span>" + badge + "</a>";
                }).join("") +
                '<button type="button" class="danger" data-action="logout">' + icon("logout") + "<span>" + esc(t("nav.logout")) + "</span></button>" +
              "</nav>" +
            "</aside>" +
            '<div class="account-main">' + inner + "</div>" +
          "</div>" +
        "</div>" +
      "</section>";
  }

  function accountHead(title, subtitle, action) {
    return '<div class="account-head">' +
      "<div><h1>" + esc(title) + "</h1>" + (subtitle ? "<p>" + esc(subtitle) + "</p>" : "") + "</div>" +
      (action || "") +
    "</div>";
  }

  function timeHM(ts) {
    try {
      return new Date(ts).toLocaleTimeString(I18N.current() === "ar" ? "ar-AE-u-nu-latn" : I18N.current() === "ru" ? "ru-RU" : "en-GB", { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return "";
    }
  }

  function listingRow(v, opts) {
    opts = opts || {};
    var l = UI.labels(v);
    var statusBadge = v.status === "sold" ? "badge-red" : v.status === "pending" ? "badge-amber" : "badge-green";
    var actions = opts.actions === false ? "" :
      '<div class="listing-actions">' +
        '<a class="icon-action" href="#/vehicle/' + esc(v.id) + '" title="' + esc(t("common.view")) + '" aria-label="' + esc(t("common.view")) + '">' + icon("eye") + "</a>" +
        '<a class="icon-action" href="#/edit-vehicle/' + esc(v.id) + '" title="' + esc(t("common.edit")) + '" aria-label="' + esc(t("common.edit")) + '">' + icon("edit") + "</a>" +
        '<button type="button" class="icon-action" data-listing-action="sold" data-id="' + esc(v.id) + '" title="' + esc(v.status === "sold" ? t("listings.markActive") : t("listings.markSold")) + '" aria-label="' + esc(v.status === "sold" ? t("listings.markActive") : t("listings.markSold")) + '">' + icon(v.status === "sold" ? "checkCircle" : "tag") + "</button>" +
        '<button type="button" class="icon-action danger" data-listing-action="delete" data-id="' + esc(v.id) + '" title="' + esc(t("common.delete")) + '" aria-label="' + esc(t("common.delete")) + '">' + icon("trash") + "</button>" +
      "</div>";
    return '<div class="listing-row">' +
      '<a class="listing-thumb" href="#/vehicle/' + esc(v.id) + '"><img src="' + esc(UI.image(v, 0, 300)) + '" alt="' + esc(v.year + " " + v.brand + " " + v.model) + '" loading="lazy"></a>' +
      '<div class="listing-info">' +
        '<h3><a href="#/vehicle/' + esc(v.id) + '">' + esc(v.brand + " " + v.model) + "</a></h3>" +
        '<div class="listing-info-meta">' +
          "<span>" + esc(v.year) + "</span>" +
          "<span>" + esc(UI.num(v.mileage)) + " " + esc(t("common.km")) + "</span>" +
          "<span>" + esc(l.location) + "</span>" +
          '<span class="badge ' + statusBadge + '">' + esc(l.status) + "</span>" +
        "</div>" +
      "</div>" +
      '<div class="listing-price"><strong>' + esc(UI.money(v.price)) + '</strong><span>' + esc(t("listings.views", { n: UI.num(Vehicles.totalViews(v)) })) + "</span></div>" +
      actions +
    "</div>";
  }

  /* ---------- Dashboard ---------- */

  function renderDashboard() {
    if (!Auth.requireAuth()) return "";
    var user = Auth.currentUser();
    if (!user) return "";
    var mine = Vehicles.getMine(user.id);
    var favs = Vehicles.favoriteVehicles();
    var threads = Store.getThreads(Vehicles.uid()).slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
    var views = mine.reduce(function (sum, v) { return sum + Vehicles.totalViews(v); }, 0);

    var stats = [
      ["car", mine.length, t("dash.stat.listings")],
      ["heart", favs.length, t("dash.stat.favorites")],
      ["message", threads.length, t("dash.stat.messages")],
      ["eye", UI.num(views), t("dash.stat.views")]
    ];

    var quick = [
      ["#/sell", "plus", t("dash.quick.add"), t("dash.quick.addText")],
      ["#/cars", "car", t("dash.quick.browse"), t("dash.quick.browseText")],
      ["#/profile", "settings", t("dash.quick.profile"), t("dash.quick.profileText")],
      ["#/favorites", "heart", t("dash.quick.favorites"), t("dash.quick.favoritesText")]
    ];

    var recentMine = mine.slice().sort(function (a, b) { return (b.added || 0) - (a.added || 0); }).slice(0, 3);
    var recentThreads = threads.slice(0, 3);
    var recentFavs = favs.slice(0, 3);

    return accountShell(user, "dashboard",
      accountHead(t("dash.welcome", { name: String(user.name).split(" ")[0] }), t("dash.subtitle"),
        '<span class="badge badge-gray">' + esc(t("dash.memberSince", { date: UI.dateShort(user.createdAt) })) + "</span>") +

      '<div class="stat-grid">' +
        stats.map(function (s) {
          return '<div class="stat-card"><div class="stat-card-top"><span class="stat-card-icon">' + icon(s[0]) + '</span></div>' +
            '<span class="stat-num-sm">' + esc(s[1]) + '</span><span class="stat-label-sm">' + esc(s[2]) + "</span></div>";
        }).join("") +
      "</div>" +

      '<div class="panel" style="margin-bottom:20px">' +
        '<div class="panel-head"><h2>' + esc(t("dash.quick.title")) + "</h2></div>" +
        '<div class="panel-body"><div class="quick-grid">' +
          quick.map(function (q) {
            return '<a class="quick-action" href="' + q[0] + '">' + icon(q[1]) + "<strong>" + esc(q[2]) + "</strong><span>" + esc(q[3]) + "</span></a>";
          }).join("") +
        "</div></div>" +
      "</div>" +

      '<div class="panel">' +
        '<div class="panel-head"><h2>' + esc(t("dash.recent.title")) + '</h2><a href="#/my-listings">' + esc(t("common.viewAll")) + "</a></div>" +
        '<div class="panel-body flush">' +
          (recentMine.length
            ? recentMine.map(function (v) { return listingRow(v, { actions: false }); }).join("")
            : UI.emptyState({ icon: "car", title: t("dash.recent.empty"), text: t("listings.empty.text"), button: '<a class="btn btn-primary btn-sm" href="#/sell">' + esc(t("dash.recent.emptyBtn")) + "</a>" })) +
        "</div>" +
      "</div>" +

      '<div class="panel">' +
        '<div class="panel-head"><h2>' + esc(t("dash.messages.title")) + '</h2><a href="#/messages">' + esc(t("dash.messages.viewAll")) + "</a></div>" +
        '<div class="panel-body flush">' +
          (recentThreads.length
            ? recentThreads.map(function (th) {
                var v = th.vehicleId ? Vehicles.getById(th.vehicleId) : null;
                var last = th.messages && th.messages[th.messages.length - 1];
                return '<a class="thread-item" href="#/messages?thread=' + esc(th.id) + '">' +
                  '<span class="thread-thumb">' + (v ? '<img src="' + esc(UI.image(v, 0, 200)) + '" alt="">' : "") + "</span>" +
                  '<span class="thread-info"><strong>' + esc(th.sellerName || "") + "</strong><span>" + esc(last ? last.text : "") + "</span></span>" +
                  '<span class="thread-meta"><time>' + esc(UI.timeAgo(th.updated)) + "</time>" + (th.unread ? '<span class="unread-dot"></span>' : "") + "</span>" +
                "</a>";
              }).join("")
            : UI.emptyState({ icon: "message", title: t("dash.messages.empty"), text: t("msg.empty.text"), button: '<a class="btn btn-primary btn-sm" href="#/messages">' + esc(t("dash.messages.viewAll")) + "</a>" })) +
        "</div>" +
      "</div>" +

      '<div class="panel">' +
        '<div class="panel-head"><h2>' + esc(t("dash.favorites.title")) + '</h2><a href="#/favorites">' + esc(t("common.viewAll")) + "</a></div>" +
        '<div class="panel-body">' +
          (recentFavs.length
            ? '<div class="cars-grid">' + recentFavs.map(UI.vehicleCard).join("") + "</div>"
            : UI.emptyState({ icon: "heart", title: t("dash.favorites.empty"), text: t("fav.empty.text"), button: '<a class="btn btn-primary btn-sm" href="#/cars">' + esc(t("dash.favorites.browse")) + "</a>" })) +
        "</div>" +
      "</div>"
    );
  }

  /* ---------- My listings ---------- */

  function renderMyListings() {
    if (!Auth.requireAuth()) return "";
    var user = Auth.currentUser();
    if (!user) return "";
    var mine = Vehicles.getMine(user.id);
    var counts = { all: mine.length, active: 0, pending: 0, sold: 0 };
    mine.forEach(function (v) {
      var st = v.status || "active";
      if (counts[st] === undefined) counts[st] = 0;
      counts[st]++;
    });
    var filtered = listingTab === "all" ? mine : mine.filter(function (v) { return (v.status || "active") === listingTab; });
    filtered = filtered.slice().sort(function (a, b) { return (b.added || 0) - (a.added || 0); });

    var tabs = ["all", "active", "pending", "sold"].map(function (tab) {
      return '<button type="button" data-listing-tab="' + tab + '" class="' + (listingTab === tab ? "active" : "") + '">' +
        esc(t("listings.tabs." + tab)) + '<span class="tab-count">' + (counts[tab] || 0) + "</span></button>";
    }).join("");

    var inner = accountHead(t("listings.title"), t("listings.subtitle"),
      '<a class="btn btn-primary" href="#/sell">' + icon("plus") + esc(t("listings.add")) + "</a>") +
      '<div class="tabs" style="margin-bottom:18px">' + tabs + "</div>" +
      '<div class="panel">' +
        '<div class="panel-body flush" id="my-listings-body">' +
          (filtered.length
            ? filtered.map(function (v) { return listingRow(v); }).join("")
            : UI.emptyState({ icon: "car", title: t("listings.empty.title"), text: t("listings.empty.text"), button: '<a class="btn btn-primary btn-sm" href="#/sell">' + esc(t("listings.empty.button")) + "</a>" })) +
        "</div>" +
      "</div>" +
      '<p class="field-hint" style="margin-top:14px">' + esc(t("listings.pendingNote")) + "</p>";

    return accountShell(user, "my-listings", inner);
  }

  function initMyListings() {
    if (!Auth.currentUser()) return;
    document.querySelectorAll("[data-listing-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        listingTab = btn.getAttribute("data-listing-tab");
        Router.refresh();
      });
    });
    var body = document.getElementById("my-listings-body");
    if (!body) return;
    body.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-listing-action]");
      if (!btn) return;
      var id = btn.getAttribute("data-id");
      var action = btn.getAttribute("data-listing-action");
      var v = Vehicles.getMineById(id);
      if (!v) return;
      if (action === "sold") {
        var makeSold = v.status !== "sold";
        Vehicles.setSold(id, makeSold);
        UI.toast(makeSold ? t("listings.markedSold") : t("listings.markedActive"), "success");
        Router.refresh();
      } else if (action === "delete") {
        UI.confirm({ title: t("form.deleteConfirm"), message: t("listings.deleteConfirm"), okText: t("common.delete"), danger: true }).then(function (ok) {
          if (!ok) return;
          Vehicles.remove(id);
          UI.toast(t("listings.deleted"), "success");
          Router.refresh();
        });
      }
    });
  }

  /* ---------- Favorites ---------- */

  function renderFavorites() {
    var user = Auth.currentUser();
    var list = Vehicles.favoriteVehicles();
    var inner = accountHead(t("fav.title"), t("fav.subtitle"), "") +
      (list.length
        ? '<div class="cars-grid">' + list.map(UI.vehicleCard).join("") + "</div>"
        : '<div class="panel">' + UI.emptyState({ icon: "heart", title: t("fav.empty.title"), text: t("fav.empty.text"), button: '<a class="btn btn-primary" href="#/cars">' + esc(t("fav.empty.button")) + "</a>" }) + "</div>") +
      (!user ? '<p class="field-hint" style="margin-top:16px">' + esc(t("fav.loginHint")) + ' <a href="#/login">' + esc(t("header.login")) + "</a></p>" : "");

    if (user) return accountShell(user, "favorites", inner);
    return '<section class="section" style="padding-top:clamp(26px,4vw,42px)"><div class="container"><div class="account-main">' + inner + "</div></div></section>";
  }

  /* ---------- Messages ---------- */

  function getThreads() {
    var list = Store.getThreads(Vehicles.uid());
    return list.slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
  }

  function findThread(id) {
    return Store.getThreads(Vehicles.uid()).filter(function (th) { return th.id === id; })[0] || null;
  }

  function saveThread(updated) {
    var uid = Vehicles.uid();
    var list = Store.getThreads(uid).map(function (th) { return th.id === updated.id ? updated : th; });
    Store.saveThreads(uid, list);
  }

  function bubblesHTML(th) {
    return (th.messages || []).map(function (m) {
      var mine = m.from === "me";
      return '<div class="bubble-row' + (mine ? " mine" : "") + '"><div class="bubble">' + esc(m.text) +
        "<time>" + esc(timeHM(m.time)) + "</time></div></div>";
    }).join("");
  }

  function chatPanelHTML(th) {
    if (!th) {
      return '<div class="chat-panel"><div class="chat-empty">' + esc(t("msg.select")) + "</div></div>";
    }
    var v = th.vehicleId ? Vehicles.getById(th.vehicleId) : null;
    var carName = v ? v.year + " " + v.brand + " " + v.model : t("msg.noVehicle");
    return '<div class="chat-panel">' +
      '<div class="chat-head">' +
        '<button type="button" class="icon-action chat-back" data-chat-back aria-label="' + esc(t("msg.back")) + '">' + icon("arrowLeft") + "</button>" +
        '<span class="thread-thumb">' + (v ? '<img src="' + esc(UI.image(v, 0, 200)) + '" alt="">' : "") + "</span>" +
        '<div class="chat-head-info">' +
          "<strong>" + esc(th.sellerName || "") + "</strong>" +
          (v
            ? '<span><a href="#/vehicle/' + esc(v.id) + '">' + esc(t("msg.about", { car: carName })) + "</a></span>"
            : "<span>" + esc(t("msg.noVehicle")) + "</span>") +
        "</div>" +
      "</div>" +
      '<div class="chat-body" id="chat-body">' + bubblesHTML(th) + "</div>" +
      '<form class="chat-form" id="chat-form" novalidate>' +
        '<input type="text" name="message" id="chat-input" placeholder="' + esc(t("msg.inputPh")) + '" autocomplete="off" aria-label="' + esc(t("msg.inputPh")) + '">' +
        '<button type="submit" class="btn btn-primary" aria-label="' + esc(t("msg.send")) + '">' + icon("arrowRight") + "</button>" +
      "</form>" +
    "</div>";
  }

  function renderMessages() {
    var user = Auth.currentUser();
    var threads = getThreads();
    var listHTML = threads.length
      ? threads.map(function (th) {
          var v = th.vehicleId ? Vehicles.getById(th.vehicleId) : null;
          var last = th.messages && th.messages[th.messages.length - 1];
          return '<button type="button" class="thread-item' + (th.id === activeThreadId ? " active" : "") + '" data-thread-id="' + esc(th.id) + '">' +
            '<span class="thread-thumb">' + (v ? '<img src="' + esc(UI.image(v, 0, 200)) + '" alt="">' : "") + "</span>" +
            '<span class="thread-info"><strong>' + esc(th.sellerName || "") + "</strong><span>" + esc(last ? last.text : "") + "</span></span>" +
            '<span class="thread-meta"><time>' + esc(UI.timeAgo(th.updated)) + "</time>" + (th.unread ? '<span class="unread-dot"></span>' : "") + "</span>" +
          "</button>";
        }).join("")
      : "";

    var current = activeThreadId ? findThread(activeThreadId) : null;

    var inner = accountHead(t("msg.title"), t("msg.subtitle"), "") +
      (threads.length
        ? '<div class="chat-layout" style="margin-bottom:0">' +
            '<aside class="chat-threads">' +
              '<div class="chat-threads-head"><h2>' + esc(t("msg.title")) + "</h2></div>" +
              listHTML +
            "</aside>" +
            chatPanelHTML(current) +
          "</div>"
        : '<div class="panel">' + UI.emptyState({ icon: "message", title: t("msg.empty.title"), text: t("msg.empty.text"), button: '<a class="btn btn-primary" href="#/cars">' + esc(t("msg.empty.button")) + "</a>" }) + "</div>");

    if (user) return accountShell(user, "messages", inner);
    return '<section class="section" style="padding-top:clamp(26px,4vw,42px)"><div class="container"><div class="account-main">' + inner + "</div></div></section>";
  }

  function initMessages() {
    var threads = getThreads();
    var qThread = param("thread");
    if (qThread && findThread(qThread)) activeThreadId = qThread;
    else if (!activeThreadId || !findThread(activeThreadId)) activeThreadId = threads.length ? threads[0].id : null;

    var current = activeThreadId ? findThread(activeThreadId) : null;
    if (!current) return;
    if (current.unread) {
      current.unread = false;
      saveThread(current);
    }

    var panel = document.querySelector(".chat-panel");
    if (panel && panel.parentNode) panel.outerHTML = chatPanelHTML(current);

    var body = document.getElementById("chat-body");
    if (body) body.scrollTop = body.scrollHeight;

    document.querySelectorAll("[data-thread-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeThreadId = btn.getAttribute("data-thread-id");
        var th = findThread(activeThreadId);
        if (th && th.unread) { th.unread = false; saveThread(th); }
        Router.refresh();
      });
    });

    var back = document.querySelector("[data-chat-back]");
    if (back) back.addEventListener("click", function () {
      activeThreadId = null;
      Router.refresh();
    });

    var form = document.getElementById("chat-form");
    var input = document.getElementById("chat-input");
    if (!form || !input) return;
    if (window.innerWidth > 900) input.focus();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      var th = findThread(activeThreadId);
      if (!th) return;
      th.messages = th.messages || [];
      th.messages.push({ from: "me", text: text, time: Date.now() });
      th.updated = Date.now();
      th.unread = false;
      saveThread(th);
      input.value = "";
      var chatBody = document.getElementById("chat-body");
      if (chatBody) {
        chatBody.insertAdjacentHTML("beforeend", bubblesHTML({ messages: [th.messages[th.messages.length - 1]] }));
        chatBody.scrollTop = chatBody.scrollHeight;
      }
      var tid = th.id;
      setTimeout(function () {
        var latest = findThread(tid);
        if (!latest) return;
        var last = latest.messages[latest.messages.length - 1];
        if (!last || last.from !== "me") return;
        latest.messages.push({
          from: "seller",
          text: t(latest.vehicleId ? "msg.sellerReply" : "msg.autoReply"),
          time: Date.now()
        });
        latest.updated = Date.now();
        latest.unread = false;
        saveThread(latest);
        if (activeThreadId === tid && document.getElementById("chat-form")) {
          Router.refresh();
        }
      }, 1200);
    });
  }

  /* ---------- Profile ---------- */

  function renderProfile() {
    if (!Auth.requireAuth()) return "";
    var user = Auth.currentUser();
    if (!user) return "";
    var cities = CAR_DATA.locations.map(function (loc) {
      return '<option value="' + esc(loc) + '"' + (user.city === loc ? " selected" : "") + ">" + esc(t("loc." + loc)) + "</option>";
    }).join("");

    var inner = accountHead(t("profile.title"), t("profile.subtitle"), '') +
      '<div class="form-card">' +
        '<div class="profile-head" id="profile-head">' +
          '<div class="profile-photo" id="profile-photo">' + UI.avatar(user, "avatar-lg") + "</div>" +
          '<div class="profile-head-info">' +
            "<strong>" + esc(user.name) + "</strong>" +
            "<span>" + esc(t("profile.memberSince", { date: UI.dateShort(user.createdAt) })) + "</span>" +
            '<div class="profile-head-actions">' +
              '<label class="btn btn-outline btn-sm" for="avatar-input">' + icon("upload") + esc(t("profile.upload")) + "</label>" +
              (user.avatar ? '<button type="button" class="btn btn-outline btn-sm" id="avatar-remove">' + esc(t("profile.removePhoto")) + "</button>" : "") +
            "</div>" +
            '<p class="field-hint" style="margin-top:8px">' + esc(t("profile.photoHint")) + "</p>" +
          "</div>" +
          '<input type="file" id="avatar-input" accept="image/jpeg,image/png,image/webp" hidden>' +
        "</div>" +

        '<form id="profile-form" novalidate>' +
          '<div class="form-section-head"><h3>' + esc(t("profile.personal")) + "</h3><p>" + esc(t("profile.personalText")) + "</p></div>" +
          '<div class="form-grid">' +
            '<div class="field" data-field="name"><label for="pf-name">' + esc(t("profile.name")) + ' <span class="req">*</span></label>' +
              '<input id="pf-name" name="name" type="text" autocomplete="name" value="' + esc(user.name) + '"><p class="field-error"></p></div>' +
            '<div class="field" data-field="email"><label for="pf-email">' + esc(t("profile.email")) + ' <span class="req">*</span></label>' +
              '<input id="pf-email" name="email" type="email" autocomplete="email" dir="ltr" value="' + esc(user.email) + '"><p class="field-hint">' + esc(t("profile.emailNote")) + '</p><p class="field-error"></p></div>' +
            '<div class="field" data-field="phone"><label for="pf-phone">' + esc(t("profile.phone")) + ' <span class="req">*</span></label>' +
              '<input id="pf-phone" name="phone" type="tel" autocomplete="tel" dir="ltr" value="' + esc(user.phone) + '"><p class="field-error"></p></div>' +
            '<div class="field" data-field="city"><label for="pf-city">' + esc(t("profile.location")) + '</label>' +
              '<select id="pf-city" name="city">' + cities + '</select><p class="field-error"></p></div>' +
            '<div class="field span-2" data-field="bio"><label for="pf-bio">' + esc(t("profile.bio")) + '</label>' +
              '<textarea id="pf-bio" name="bio" rows="3" placeholder="' + esc(t("profile.bioPh")) + '">' + esc(user.bio || "") + '</textarea><p class="field-error"></p></div>' +
          "</div>" +
          '<button type="submit" class="btn btn-primary" id="profile-submit">' + esc(t("common.saveChanges")) + "</button>" +
        "</form>" +
      "</div>" +

      '<div class="form-card" style="margin-top:20px">' +
        '<form id="password-form" novalidate>' +
          '<div class="form-section-head"><h3>' + esc(t("profile.security")) + "</h3><p>" + esc(t("profile.securityText")) + "</p></div>" +
          '<div class="error-banner hidden"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><span></span></div>' +
          '<div class="field" data-field="current"><label for="pw-current">' + esc(t("profile.current")) + '</label>' +
            '<input id="pw-current" name="current" type="password" autocomplete="current-password" placeholder="••••••••" dir="ltr"><p class="field-error"></p></div>' +
          '<div class="field-row">' +
            '<div class="field" data-field="next"><label for="pw-next">' + esc(t("profile.new")) + '</label>' +
              '<input id="pw-next" name="next" type="password" autocomplete="new-password" placeholder="••••••••" dir="ltr"><p class="field-error"></p></div>' +
            '<div class="field" data-field="confirm"><label for="pw-confirm">' + esc(t("profile.confirm")) + '</label>' +
              '<input id="pw-confirm" name="confirm" type="password" autocomplete="new-password" placeholder="••••••••" dir="ltr"><p class="field-error"></p></div>' +
          "</div>" +
          '<button type="submit" class="btn btn-primary" id="password-submit">' + esc(t("profile.updatePassword")) + "</button>" +
        "</form>" +
      "</div>";

    return accountShell(user, "profile", inner);
  }

  function fieldError(form, name, msg) {
    var field = form.querySelector('[data-field="' + name + '"]');
    if (!field) return;
    field.classList.add("invalid");
    var err = field.querySelector(".field-error");
    if (err) err.textContent = msg;
  }

  function clearFormErrors(form) {
    form.querySelectorAll(".field.invalid").forEach(function (f) { f.classList.remove("invalid"); });
    form.querySelectorAll(".field-error").forEach(function (e) { e.textContent = ""; });
    var banner = form.querySelector(".error-banner");
    if (banner) banner.classList.add("hidden");
  }

  function readAvatar(file) {
    return new Promise(function (resolve) {
      if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) { resolve(null); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var size = 256;
          var scale = Math.max(size / img.width, size / img.height);
          var w = Math.max(size, Math.round(img.width * scale));
          var h = Math.max(size, Math.round(img.height * scale));
          var canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, Math.round((size - w) / 2), Math.round((size - h) / 2), w, h);
          try { resolve(canvas.toDataURL("image/jpeg", 0.8)); } catch (e) { resolve(null); }
        };
        img.onerror = function () { resolve(null); };
        img.src = reader.result;
      };
      reader.onerror = function () { resolve(null); };
      reader.readAsDataURL(file);
    });
  }

  function initProfile() {
    var user = Auth.currentUser();
    if (!user) return;

    var avatarInput = document.getElementById("avatar-input");
    if (avatarInput) {
      avatarInput.addEventListener("change", function () {
        var file = avatarInput.files && avatarInput.files[0];
        avatarInput.value = "";
        if (!file) return;
        readAvatar(file).then(function (src) {
          if (!src) { UI.toast(t("profile.photoInvalid"), "error"); return; }
          Auth.updateProfile({ avatar: src });
          UI.toast(t("profile.photoSaved"), "success");
          Router.refresh();
        });
      });
    }
    var removeAvatar = document.getElementById("avatar-remove");
    if (removeAvatar) {
      removeAvatar.addEventListener("click", function () {
        Auth.updateProfile({ avatar: "" });
        UI.toast(t("profile.photoSaved"), "success");
        Router.refresh();
      });
    }

    var form = document.getElementById("profile-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        clearFormErrors(form);
        var name = form.elements.name.value.trim();
        var email = form.elements.email.value.trim();
        var phone = form.elements.phone.value.trim();
        var city = form.elements.city.value;
        var bio = form.elements.bio.value.trim();
        var bad = false;
        if (!name) { fieldError(form, "name", t("auth.errors.nameRequired")); bad = true; }
        if (!email) { fieldError(form, "email", t("auth.errors.emailRequired")); bad = true; }
        else if (!Auth.validEmail(email)) { fieldError(form, "email", t("auth.errors.emailInvalid")); bad = true; }
        else {
          var existing = Store.findUserByEmail(email);
          if (existing && existing.id !== user.id) { fieldError(form, "email", t("auth.errors.emailExists")); bad = true; }
        }
        if (!phone) { fieldError(form, "phone", t("auth.errors.phoneRequired")); bad = true; }
        else if (!Auth.validPhone(phone)) { fieldError(form, "phone", t("auth.errors.phoneInvalid")); bad = true; }
        if (bad) return;

        Auth.updateProfile({
          name: name,
          email: email.toLowerCase(),
          phone: phone,
          city: city,
          bio: bio
        });
        UI.toast(t("profile.saved"), "success");
        Router.refresh();
      });
    }

    var pwForm = document.getElementById("password-form");
    if (pwForm) {
      pwForm.addEventListener("submit", function (e) {
        e.preventDefault();
        clearFormErrors(pwForm);
        var current = pwForm.elements.current.value;
        var next = pwForm.elements.next.value;
        var confirm = pwForm.elements.confirm.value;
        var bad = false;
        if (!current) { fieldError(pwForm, "current", t("auth.errors.currentRequired")); bad = true; }
        if (!next) { fieldError(pwForm, "next", t("auth.errors.passwordRequired")); bad = true; }
        else if (next.length < 6) { fieldError(pwForm, "next", t("auth.errors.passwordShort")); bad = true; }
        if (!confirm) { fieldError(pwForm, "confirm", t("auth.errors.confirmRequired")); bad = true; }
        else if (confirm !== next) { fieldError(pwForm, "confirm", t("auth.errors.passwordMismatch")); bad = true; }
        if (bad) return;

        var res = Auth.changePassword(current, next);
        if (!res.ok) {
          var key = res.error === "passwordShort" ? "auth.errors.passwordShort" : "auth.errors." + res.error;
          if (res.error === "currentWrong" || res.error === "currentRequired") fieldError(pwForm, "current", t(key));
          else fieldError(pwForm, "next", t(key));
          return;
        }
        pwForm.reset();
        UI.toast(t("profile.passwordUpdated"), "success");
      });
    }
  }

  window.Pages.dashboard = { render: renderDashboard, init: function () {}, meta: "meta.dashboard.title", auth: true };
  window.Pages.myListings = { render: renderMyListings, init: initMyListings, meta: "meta.myListings.title", auth: true };
  window.Pages.favorites = { render: renderFavorites, init: function () {}, meta: "meta.favorites.title" };
  window.Pages.messages = { render: renderMessages, init: initMessages, meta: "meta.messages.title" };
  window.Pages.profile = { render: renderProfile, init: initProfile, meta: "meta.profile.title", auth: true };
})();
