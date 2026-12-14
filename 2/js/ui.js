/* AURUM Motors — shared UI helpers & components */

(function () {
  "use strict";

  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-7h5v7"/>',
    car: '<path d="M5 16H3.5v-3.2L5.7 7h12.6l2.2 5.8V16H19"/><path d="M6 16h12"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/><path d="M5.5 12h13"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 21a6.5 6.5 0 0 1 13 0"/><path d="M16.5 4.8a3.5 3.5 0 0 1 0 6.4"/><path d="M18 14.2a6.5 6.5 0 0 1 3.5 6.8"/>',
    message: '<path d="M21 11.5A8.4 8.4 0 0 1 12.5 20c-1.5 0-3-.4-4.2-1.1L3 20l1.2-5A8.4 8.4 0 1 1 21 11.5Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    filter: '<path d="M3 5h18M6 12h12M10 19h4"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="18" r="1" fill="currentColor" stroke="none"/>',
    location: '<path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 14 4-4"/><circle cx="12" cy="14" r="1.5"/>',
    fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M3 21h12M4 9h10"/><path d="M14 8h3l2 3v7a2 2 0 0 1-4 0v-4h-1"/>',
    gearbox: '<circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    arrowRight: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z" fill="currentColor" stroke="none"/>',
    shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/><path d="M10 11v5M14 11v5"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    dashboard: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
    spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1 7 4.5-2.5L16.5 21l-1-7"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18"/><circle cx="17" cy="15" r="1.2" fill="currentColor" stroke="none"/>',
    wrench: '<path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.8 2.8 0 0 1-4-4l9-9a4 4 0 0 0-1-1Z"/>',
    key: '<circle cx="7.5" cy="15.5" r="3.5"/><path d="m10 13 8-8M15 5l3 3M17 3l3 3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
    tag: '<path d="M20 12 12 20l-9-9V3h8l9 9Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
    whatsapp: '<path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5a8.5 8.5 0 1 1 16-4Z"/><path d="M8.5 9.5c.5 2 2 3.5 4 4l1.2-1.2 2 .7c.2 1-.4 1.8-1.4 2-3 .5-6.8-3.3-6.3-6.3.2-1 1-1.6 2-1.4l.7 2-1.2 1.2Z"/>',
    filter2: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    receipt: '<path d="M5 3v18l3-2 4 2 4-2 3 2V3l-3 2-4-2-4 2-3-2Z"/><path d="M9 8h6M9 12h6"/>'
  };

  var LOCALES = { en: "en-GB", ru: "ru-RU", ar: "ar-AE-u-nu-latn" };

  function icon(name, cls) {
    var body = ICONS[name];
    if (!body) return "";
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' +
      (cls ? ' class="' + cls + '"' : "") + ' aria-hidden="true">' + body + "</svg>";
  }

  function esc(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function num(n) {
    return new Intl.NumberFormat("en-US").format(Number(n) || 0);
  }

  function money(n) {
    var value = num(n);
    if (I18N.current() === "ar") return value + " درهم";
    return "AED " + value;
  }

  function dateShort(ts) {
    if (!ts) return "";
    var locale = LOCALES[I18N.current()] || "en-GB";
    try {
      return new Date(ts).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
    } catch (e) {
      return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    }
  }

  function timeAgo(ts) {
    var diff = Math.max(0, Date.now() - Number(ts || 0));
    var mins = Math.floor(diff / 60000);
    if (mins < 1) return I18N.t("time.justNow");
    if (mins < 60) return I18N.t("time.minutesAgo", { n: mins });
    var hours = Math.floor(mins / 60);
    if (hours < 24) return I18N.t("time.hoursAgo", { n: hours });
    var days = Math.floor(hours / 24);
    if (days < 7) return I18N.t("time.daysAgo", { n: days });
    if (days < 30) return I18N.t("time.weeksAgo", { n: Math.floor(days / 7) });
    return I18N.t("time.monthsAgo", { n: Math.floor(days / 30) });
  }

  function initials(name) {
    return String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(function (p) { return p.charAt(0).toUpperCase(); })
      .join("");
  }

  function avatar(user, cls) {
    user = user || {};
    if (user.avatar) {
      return '<span class="avatar ' + (cls || "") + '"><img src="' + esc(user.avatar) + '" alt="' + esc(user.name || "") + '"></span>';
    }
    return '<span class="avatar ' + (cls || "") + '">' + esc(initials(user.name)) + "</span>";
  }

  function labels(v) {
    return {
      fuel: I18N.t("fuel." + v.fuel),
      transmission: I18N.t("transmission." + v.transmission),
      body: I18N.t("body." + v.body),
      condition: I18N.t("condition." + v.condition),
      location: I18N.t("loc." + v.location),
      status: I18N.t("status." + (v.status || "active"))
    };
  }

  function image(v, index, width) {
    var imgs = (v && v.images) || [];
    var src = imgs[index || 0] || imgs[0];
    if (!src) src = CAR_DATA.photo("1503376780353-7e6692767b70", width || 1200);
    if (width && src.indexOf("images.unsplash.com") !== -1) {
      src = src.replace(/w=\d+/, "w=" + width);
    }
    return src;
  }

  function buildDescription(v) {
    var n = v.descTemplate || ((String(v.id || "").replace(/\D/g, "").length % 3) + 1);
    if (n < 1 || n > 3) n = 1;
    var key = n === 1 ? "vehicle.description.template" : "vehicle.description.template" + n;
    var l = labels(v);
    if (v.customDescription) return v.customDescription;
    return I18N.t(key, {
      year: v.year,
      brand: v.brand,
      model: v.model,
      color: v.color,
      mileage: num(v.mileage),
      engine: v.engine,
      fuel: l.fuel,
      transmission: l.transmission,
      condition: l.condition,
      body: l.body,
      location: l.location
    });
  }

  function vehicleCard(v) {
    var fav = window.Vehicles ? Vehicles.isFavorite(v.id) : false;
    var l = labels(v);
    var badge = "";
    if (v.featured) badge = '<span class="badge badge-navy">' + esc(I18N.t("common.featured")) + "</span>";
    else if (v.condition === "certified") badge = '<span class="badge badge-green">' + esc(I18N.t("common.certified")) + "</span>";
    else if (v.fuel === "electric") badge = '<span class="badge badge-electric">' + esc(I18N.t("cat.electric")) + "</span>";
    else badge = '<span class="badge badge-gray">' + esc(l.condition) + "</span>";

    var photoCount = (v.images && v.images.length) || 0;
    return '' +
      '<article class="car-card" data-vehicle="' + esc(v.id) + '">' +
        '<div class="car-media">' +
          '<a href="#/vehicle/' + esc(v.id) + '" aria-label="' + esc(v.brand + " " + v.model) + '">' +
            '<img src="' + esc(image(v, 0, 900)) + '" alt="' + esc(v.year + " " + v.brand + " " + v.model) + '" loading="lazy">' +
          "</a>" +
          '<div class="car-badges">' + badge + "</div>" +
          '<button type="button" class="btn-heart js-fav ' + (fav ? "active" : "") + '" data-fav="' + esc(v.id) + '" aria-label="' + esc(I18N.t("vehicle.save")) + '" aria-pressed="' + (fav ? "true" : "false") + '">' + icon("heart") + "</button>" +
          (photoCount > 1 ? '<span class="car-media-count">' + icon("camera") + photoCount + "</span>" : "") +
          (v.status === "sold" ? '<div class="car-sold-overlay"><span>' + esc(I18N.t("common.sold")) + "</span></div>" : "") +
        "</div>" +
        '<div class="car-body">' +
          '<div class="car-topline"><span class="car-brand">' + esc(v.brand) + '</span><span class="car-condition">' + esc(v.location ? l.location : "") + "</span></div>" +
          '<h3 class="car-title"><a href="#/vehicle/' + esc(v.id) + '">' + esc(v.model) + "</a></h3>" +
          '<p class="car-sub">' + esc(v.year) + " · " + esc(l.body) + " · " + esc(l.fuel) + "</p>" +
          '<div class="car-specs">' +
            '<span class="car-spec">' + icon("gauge") + esc(num(v.mileage)) + " " + esc(I18N.t("common.km")) + "</span>" +
            '<span class="car-spec">' + icon("gearbox") + esc(l.transmission) + "</span>" +
            '<span class="car-spec">' + icon("fuel") + esc(l.fuel) + "</span>" +
          "</div>" +
          '<div class="car-foot">' +
            '<div class="car-price"><strong>' + esc(money(v.price)) + '</strong><span>' + esc(I18N.t("vehicle.priceNote")) + "</span></div>" +
            '<span class="car-location">' + icon("location") + esc(l.location) + "</span>" +
          "</div>" +
        "</div>" +
      "</article>";
  }

  function skeletonCards(n) {
    var out = "";
    for (var i = 0; i < (n || 6); i++) {
      out += '<div class="skeleton"><div class="skeleton-media"></div><div class="skeleton-body">' +
        '<div class="skeleton-line w-40"></div><div class="skeleton-line w-70"></div>' +
        '<div class="skeleton-line w-55"></div><div class="skeleton-line w-40"></div></div></div>';
    }
    return out;
  }

  function emptyState(opts) {
    opts = opts || {};
    return '<div class="empty-state">' +
      '<span class="empty-icon">' + icon(opts.icon || "car") + "</span>" +
      "<h2>" + esc(opts.title || "") + "</h2>" +
      "<p>" + esc(opts.text || "") + "</p>" +
      (opts.button || "") +
      "</div>";
  }

  function toast(message, type) {
    var stack = document.getElementById("toast-stack");
    if (!stack) return;
    var el = document.createElement("div");
    el.className = "toast " + (type || "info");
    var ic = type === "success" ? "checkCircle" : type === "error" ? "alert" : "info";
    el.innerHTML = icon(ic) + "<span>" + esc(message) + "</span>";
    stack.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, 280);
    }, 3600);
  }

  function closeModalNode(node) {
    if (!node) return;
    node.remove();
    if (!document.querySelector(".modal-overlay")) document.body.style.overflow = "";
  }

  function openModal(opts) {
    opts = opts || {};
    var root = document.getElementById("modal-root");
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    var size = opts.size === "lg" ? " modal-lg" : opts.size === "lightbox" ? " modal-lightbox" : "";
    var head = "";
    if (opts.size === "lightbox") {
      head = '<div class="modal-head"><button type="button" class="modal-close" data-modal-close aria-label="' + esc(I18N.t("common.close")) + '">' + icon("close") + "</button></div>";
    } else {
      head = '<div class="modal-head"><div>' +
        (opts.title ? "<h2>" + esc(opts.title) + "</h2>" : "") +
        (opts.subtitle ? "<p>" + esc(opts.subtitle) + "</p>" : "") +
        '</div><button type="button" class="modal-close" data-modal-close aria-label="' + esc(I18N.t("common.close")) + '">' + icon("close") + "</button></div>";
    }
    overlay.innerHTML = '<div class="modal' + size + '" role="dialog" aria-modal="true">' + head +
      '<div class="modal-body">' + (opts.body || "") + "</div>" +
      (opts.footer ? '<div class="modal-foot">' + opts.footer + "</div>" : "") + "</div>";

    function close() {
      closeModalNode(overlay);
      document.removeEventListener("keydown", onKey);
      if (opts.onClose) opts.onClose();
    }
    function onKey(e) { if (e.key === "Escape") close(); }

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
      var closer = e.target.closest("[data-modal-close]");
      if (closer) close();
    });
    document.addEventListener("keydown", onKey);
    root.appendChild(overlay);
    document.body.style.overflow = "hidden";

    var focusTarget = overlay.querySelector("input, textarea, select, button");
    setTimeout(function () { if (focusTarget) focusTarget.focus(); }, 40);

    if (opts.onMount) opts.onMount(overlay, close);
    return { el: overlay, close: close };
  }

  function confirmDialog(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var m = openModal({
        title: opts.title || I18N.t("common.confirm"),
        body: "<p style=\"color:var(--muted);font-size:.9rem;line-height:1.6\">" + esc(opts.message || "") + "</p>",
        footer: '<button type="button" class="btn btn-outline" data-act="cancel">' + esc(I18N.t("common.cancel")) + "</button>" +
          '<button type="button" class="btn ' + (opts.danger ? "btn-danger" : "btn-primary") + '" data-act="ok">' + esc(opts.okText || I18N.t("common.delete")) + "</button>",
        onMount: function (el, close) {
          el.querySelector('[data-act="cancel"]').addEventListener("click", function () { resolve(false); close(); });
          el.querySelector('[data-act="ok"]').addEventListener("click", function () { resolve(true); close(); });
        },
        onClose: function () { resolve(false); }
      });
      return m;
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        resolve();
      } catch (e) { reject(e); }
    });
  }

  function share(v) {
    var url = location.origin + location.pathname + "#/vehicle/" + v.id;
    if (navigator.share) {
      navigator.share({ title: v.year + " " + v.brand + " " + v.model, text: I18N.t("share.title"), url: url })
        .catch(function () { /* cancelled */ });
      return;
    }
    copyText(url).then(function () {
      toast(I18N.t("vehicle.shareCopied"), "success");
    }).catch(function () {
      toast(I18N.t("common.copied"), "success");
    });
  }

  function debounce(fn, wait) {
    var timer;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, wait || 250);
    };
  }

  function refreshFavBadge() {
    var badge = document.getElementById("favorites-count");
    if (!badge) return;
    var count = window.Vehicles ? Vehicles.getFavorites().length : 0;
    badge.textContent = count;
    badge.hidden = count === 0;
  }

  function authLinks(prefix) {
    return '<a href="#/login">' + icon("user") + "<span>" + esc(I18N.t("nav.login")) + "</span></a>" +
      '<a href="#/register">' + icon("plus") + "<span>" + esc(I18N.t("nav.register")) + "</span></a>";
  }

  function userLinks(compact) {
    var links = [
      ["#/dashboard", "dashboard", I18N.t("nav.dashboard")],
      ["#/my-listings", "car", I18N.t("nav.myListings")],
      ["#/favorites", "heart", I18N.t("nav.favorites")],
      ["#/messages", "message", I18N.t("nav.messages")],
      ["#/profile", "settings", I18N.t("nav.profile")]
    ];
    return links.map(function (l) {
      return '<a href="' + l[0] + '">' + icon(l[1]) + "<span>" + esc(l[2]) + "</span></a>";
    }).join("") +
      '<div class="user-dropdown-sep"></div>' +
      '<button type="button" class="danger" data-action="logout">' + icon("logout") + "<span>" + esc(I18N.t("nav.logout")) + "</span></button>";
  }

  function renderHeaderAuth() {
    var header = document.getElementById("header-auth");
    var mobile = document.getElementById("mobile-auth");
    if (!header) return;
    var user = window.Auth ? Auth.currentUser() : null;

    if (!user) {
      header.innerHTML =
        '<a class="auth-login-link" href="#/login">' + icon("user") + esc(I18N.t("header.login")) + "</a>" +
        '<a class="btn btn-outline btn-sm" href="#/register" style="height:40px">' + esc(I18N.t("header.register")) + "</a>";
      if (mobile) mobile.innerHTML =
        authLinks() +
        '<a href="#/favorites">' + icon("heart") + "<span>" + esc(I18N.t("nav.favorites")) + "</span></a>";
      return;
    }

    header.innerHTML =
      '<div class="user-menu" id="user-menu">' +
        '<button type="button" class="user-btn" id="user-btn" aria-haspopup="menu" aria-expanded="false">' +
          avatar(user) +
          '<span class="user-btn-name">' + esc(String(user.name || "").split(" ")[0]) + "</span>" +
          icon("chevronDown") +
        "</button>" +
        '<div class="user-dropdown" role="menu">' +
          '<div class="user-dropdown-head"><strong>' + esc(user.name) + "</strong><span>" + esc(user.email) + "</span></div>" +
          userLinks() +
        "</div>" +
      "</div>";

    if (mobile) {
      mobile.innerHTML =
        '<a href="#/dashboard">' + icon("dashboard") + "<span>" + esc(I18N.t("nav.dashboard")) + "</span></a>" +
        '<a href="#/my-listings">' + icon("car") + "<span>" + esc(I18N.t("nav.myListings")) + "</span></a>" +
        '<a href="#/favorites">' + icon("heart") + "<span>" + esc(I18N.t("nav.favorites")) + "</span></a>" +
        '<a href="#/messages">' + icon("message") + "<span>" + esc(I18N.t("nav.messages")) + "</span></a>" +
        '<a href="#/profile">' + icon("settings") + "<span>" + esc(I18N.t("nav.profile")) + "</span></a>" +
        '<button type="button" class="danger" data-action="logout">' + icon("logout") + "<span>" + esc(I18N.t("nav.logout")) + "</span></button>";
    }
  }

  function refreshHeader() {
    renderHeaderAuth();
    refreshFavBadge();
  }

  function setActiveNav(name) {
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === name);
    });
  }

  function closeAllMenus(except) {
    ["lang-switch", "user-menu"].forEach(function (id) {
      if (id === except) return;
      var el = document.getElementById(id);
      if (el) el.classList.remove("open");
      var btn = el && (el.querySelector("button[aria-expanded]") || document.getElementById("lang-btn"));
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function setButtonLoading(btn, loading, label) {
    if (!btn) return;
    if (loading) {
      btn.dataset.original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span>' + (label ? esc(label) : "");
    } else {
      btn.disabled = false;
      if (btn.dataset.original) btn.innerHTML = btn.dataset.original;
    }
  }

  window.UI = {
    icon: icon,
    esc: esc,
    num: num,
    money: money,
    dateShort: dateShort,
    timeAgo: timeAgo,
    initials: initials,
    avatar: avatar,
    labels: labels,
    image: image,
    buildDescription: buildDescription,
    vehicleCard: vehicleCard,
    skeletonCards: skeletonCards,
    emptyState: emptyState,
    toast: toast,
    modal: openModal,
    confirm: confirmDialog,
    copy: copyText,
    share: share,
    debounce: debounce,
    refreshFavBadge: refreshFavBadge,
    renderHeaderAuth: renderHeaderAuth,
    refreshHeader: refreshHeader,
    setActiveNav: setActiveNav,
    closeAllMenus: closeAllMenus,
    setButtonLoading: setButtonLoading
  };
})();
