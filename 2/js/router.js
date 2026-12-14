(function () {
  "use strict";

  var ROUTES = [
    { path: "/", page: "home" },
    { path: "/home", page: "home" },
    { path: "/cars", page: "cars" },
    { path: "/vehicle/:id", page: "vehicle" },
    { path: "/about", page: "about" },
    { path: "/contact", page: "contact" },
    { path: "/faq", page: "faq" },
    { path: "/privacy", page: "privacy" },
    { path: "/terms", page: "terms" },
    { path: "/login", page: "login" },
    { path: "/register", page: "register" },
    { path: "/forgot", page: "forgot" },
    { path: "/dashboard", page: "dashboard" },
    { path: "/my-listings", page: "myListings" },
    { path: "/sell", page: "addVehicle" },
    { path: "/add-vehicle", page: "addVehicle" },
    { path: "/edit-vehicle/:id", page: "editVehicle" },
    { path: "/favorites", page: "favorites" },
    { path: "/messages", page: "messages" },
    { path: "/profile", page: "profile" }
  ];

  var NAV = {
    home: "home",
    cars: "cars",
    vehicle: "cars",
    about: "about",
    contact: "contact",
    faq: "faq"
  };

  var current = { path: "/", page: "home", params: {}, routeId: null };

  function t(k, v) { return I18N.t(k, v); }

  function parseQuery(qs) {
    var params = {};
    if (!qs) return params;
    qs.split("&").forEach(function (pair) {
      if (!pair) return;
      var idx = pair.indexOf("=");
      var key = idx === -1 ? pair : pair.slice(0, idx);
      var value = idx === -1 ? "" : pair.slice(idx + 1);
      try { key = decodeURIComponent(key.replace(/\+/g, " ")); } catch (e) { /* ignore */ }
      try { value = decodeURIComponent(value.replace(/\+/g, " ")); } catch (e) { /* ignore */ }
      if (key) params[key] = value;
    });
    return params;
  }

  function parseHash() {
    var raw = location.hash || "";
    if (raw.charAt(0) === "#") raw = raw.slice(1);
    if (!raw) raw = "/";
    var qIndex = raw.indexOf("?");
    var path = qIndex === -1 ? raw : raw.slice(0, qIndex);
    var qs = qIndex === -1 ? "" : raw.slice(qIndex + 1);
    if (path.charAt(0) !== "/") path = "/" + path;
    path = path.replace(/\/+$/, "") || "/";
    return { path: path, params: parseQuery(qs) };
  }

  function matchRoute(path) {
    var segments = path.split("/").filter(Boolean);
    for (var i = 0; i < ROUTES.length; i++) {
      var route = ROUTES[i];
      var pattern = route.path.split("/").filter(Boolean);
      if (pattern.length !== segments.length) continue;
      var routeId = null;
      var ok = true;
      for (var j = 0; j < pattern.length; j++) {
        if (pattern[j].charAt(0) === ":") {
          try { routeId = decodeURIComponent(segments[j]); } catch (e) { routeId = segments[j]; }
        } else if (pattern[j] !== segments[j]) {
          ok = false;
          break;
        }
      }
      if (ok) return { page: route.page, routeId: routeId };
    }
    return { page: "notFound", routeId: null };
  }

  function buildQuery(params) {
    var parts = [];
    Object.keys(params || {}).forEach(function (key) {
      var value = params[key];
      if (value === undefined || value === null || value === "" || key.charAt(0) === "_") return;
      parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(value));
    });
    return parts.join("&");
  }

  function setTitle(page, pageKey, routeId) {
    var title = "";
    if (pageKey === "notFound") {
      title = t("notFound.title") + " — AURUM Motors";
    } else if (page.meta) {
      var vars = {};
      if (pageKey === "vehicle" && routeId) {
        var v = Vehicles.getById(routeId);
        if (v) vars.car = v.year + " " + v.brand + " " + v.model;
      }
      title = t(page.meta, vars);
    }
    if (title) document.title = title;

    if (page.desc) {
      var meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", t(page.desc));
    }
  }

  function hideLoader() {
    var loader = document.getElementById("route-loader");
    if (!loader) return;
    setTimeout(function () { loader.classList.remove("active"); }, 120);
  }

  function render(options) {
    options = options || {};
    var parsed = parseHash();
    var matched = matchRoute(parsed.path);
    current = { path: parsed.path, page: matched.page, params: parsed.params, routeId: matched.routeId };

    var page = (window.Pages && Pages[matched.page]) || (window.Pages && Pages.notFound);
    var app = document.getElementById("app");
    if (!page || !app) return;

    var html = page.render(parsed.params, matched.routeId);
    if (html === undefined || html === null || html === "") return;

    var loader = document.getElementById("route-loader");
    if (loader) loader.classList.add("active");

    app.innerHTML = html;
    document.body.setAttribute("data-route", matched.page);

    UI.setActiveNav(NAV[matched.page] || "");
    setTitle(page, matched.page, matched.routeId);
    UI.closeAllMenus();
    UI.refreshHeader();

    if (page.init) page.init(parsed.params, matched.routeId);

    if (options.keepScroll) window.scrollTo(0, options.y || 0);
    else window.scrollTo(0, 0);

    document.dispatchEvent(new CustomEvent("aurum:route", { detail: { page: matched.page, params: parsed.params, id: matched.routeId } }));
    hideLoader();
  }

  function go(path) {
    if (!path) path = "/home";
    path = String(path);
    if (path.charAt(0) === "#") path = path.slice(1);
    if (path.charAt(0) !== "/") path = "/" + path;
    if (location.hash === "#" + path) {
      render();
      return;
    }
    location.hash = "#" + path;
  }

  function refresh() {
    var y = window.pageYOffset || 0;
    render({ keepScroll: true, y: y });
  }

  function setQuery(params) {
    var qs = buildQuery(params);
    var hash = "#" + current.path + (qs ? "?" + qs : "");
    current.params = params || {};
    if (location.hash === hash) return;
    if (window.history && history.replaceState) {
      history.replaceState(null, "", location.pathname + location.search + hash);
    } else {
      location.replace(hash);
    }
  }

  function start() {
    if (!location.hash) {
      if (window.history && history.replaceState) history.replaceState(null, "", location.pathname + location.search + "#/home");
      else location.hash = "#/home";
    }
    render();
    window.addEventListener("hashchange", function () { render(); });
  }

  if (window.Pages) {
    Pages.notFound = {
      render: function () {
        return '<section class="section">' +
          '<div class="container">' +
            UI.emptyState({
              icon: "alert",
              title: t("notFound.title"),
              text: t("notFound.text"),
              button: '<a class="btn btn-primary" href="#/home">' + UI.esc(t("notFound.button")) + "</a>"
            }) +
          "</div>" +
        "</section>";
      },
      init: function () {},
      meta: null
    };
  }

  window.Router = {
    start: start,
    go: go,
    refresh: refresh,
    setQuery: setQuery,
    current: function () { return current; }
  };
})();
