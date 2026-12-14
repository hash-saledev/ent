/* AURUM Motors — catalogue, filters, vehicle details */

(function () {
  "use strict";

  window.Pages = window.Pages || {};
  var PAGE_SIZE = 9;
  var state = {};
  var viewMode = "grid";

  function esc(s) { return UI.esc(s); }
  function t(k, v) { return I18N.t(k, v); }
  function icon(n) { return UI.icon(n); }

  function option(value, label, current) {
    return '<option value="' + esc(value) + '"' + (String(current || "") === String(value) ? " selected" : "") + ">" + esc(label) + "</option>";
  }

  function yearOptions(current, placeholder) {
    var out = '<option value="">' + esc(placeholder) + "</option>";
    for (var y = 2026; y >= 1995; y--) out += option(y, y, current);
    return out;
  }

  function panelField(label, inner) {
    return '<div class="filter-group"><span class="filter-group-title">' + esc(label) + "</span>" + inner + "</div>";
  }

  /* ======================================================================
     CARS LISTING PAGE
     ====================================================================== */

  function carsPage(params) {
    params = params || {};
    var initial = Vehicles.search(params);
    var shown = initial.slice(0, PAGE_SIZE);

    return '' +
      '<section class="page-hero">' +
        '<div class="container">' +
          '<nav class="breadcrumb" aria-label="Breadcrumb">' +
            '<a href="#/home">' + esc(t("vehicle.home")) + "</a>" + icon("chevronRight") +
            "<span>" + esc(t("nav.cars")) + "</span>" +
          "</nav>" +
          "<h1>" + esc(t("cars.title")) + "</h1>" +
          "<p>" + esc(t("cars.subtitle")) + "</p>" +
        "</div>" +
      "</section>" +
      '<section class="section" style="padding-top:clamp(28px,4vw,44px)">' +
        '<div class="container">' +
          '<div class="cars-layout">' +
            '<div class="filters-backdrop" id="filters-backdrop"></div>' +
            '<aside class="filters-panel" id="filters-panel" aria-label="' + esc(t("cars.filters.title")) + '">' +
              '<div class="filters-head">' +
                "<h2>" + icon("filter") + esc(t("cars.filters.title")) + "</h2>" +
                '<button type="button" class="filters-reset" id="filters-reset-top">' + esc(t("cars.filters.reset")) + "</button>" +
                '<button type="button" class="filters-close" id="filters-close" aria-label="' + esc(t("cars.filters.close")) + '" style="display:none">' + icon("close") + "</button>" +
              "</div>" +
              '<form id="filters-form" novalidate>' +
                panelField(t("common.brand"),
                  '<select name="brand"><option value="">' + esc(t("common.all")) + "</option>" +
                    CAR_DATA.brands.map(function (b) { return option(b.name, b.name, params.brand); }).join("") +
                  "</select>") +
                panelField(t("cars.filters.price"),
                  '<div class="range-row"><input type="number" name="minPrice" min="0" step="1000" placeholder="' + esc(t("common.from")) + '" value="' + esc(params.minPrice || "") + '" inputmode="numeric"><span>—</span>' +
                  '<input type="number" name="maxPrice" min="0" step="1000" placeholder="' + esc(t("common.to")) + '" value="' + esc(params.maxPrice || "") + '" inputmode="numeric"></div>') +
                panelField(t("cars.filters.year"),
                  '<div class="range-row"><select name="minYear">' + yearOptions(params.minYear, t("common.from")) + "</select><span>—</span>" +
                  '<select name="maxYear">' + yearOptions(params.maxYear, t("common.to")) + "</select></div>") +
                panelField(t("cars.filters.mileage"),
                  '<select name="maxMileage"><option value="">' + esc(t("cars.filters.mileageAny")) + "</option>" +
                    [[25000, "25,000"], [50000, "50,000"], [75000, "75,000"], [100000, "100,000"], [150000, "150,000"]].map(function (m) {
                      return option(m[0], m[1] + " " + t("common.km"), params.maxMileage);
                    }).join("") +
                  "</select>") +
                panelField(t("common.fuel"),
                  '<select name="fuel"><option value="">' + esc(t("common.any")) + "</option>" +
                    CAR_DATA.fuels.map(function (f) { return option(f, t("fuel." + f), params.fuel); }).join("") +
                  "</select>") +
                panelField(t("common.transmission"),
                  '<select name="transmission"><option value="">' + esc(t("common.any")) + "</option>" +
                    CAR_DATA.transmissions.map(function (x) { return option(x, t("transmission." + x), params.transmission); }).join("") +
                  "</select>") +
                panelField(t("common.body"),
                  '<select name="body"><option value="">' + esc(t("common.any")) + "</option>" +
                    CAR_DATA.bodies.map(function (b) { return option(b, t("body." + b), params.body); }).join("") +
                  "</select>") +
                panelField(t("common.condition"),
                  '<select name="condition"><option value="">' + esc(t("common.any")) + "</option>" +
                    CAR_DATA.conditions.map(function (c) { return option(c, t("condition." + c), params.condition); }).join("") +
                  "</select>") +
                panelField(t("cars.filters.location"),
                  '<select name="location"><option value="">' + esc(t("common.any")) + "</option>" +
                    CAR_DATA.locations.map(function (l) { return option(l, t("loc." + l), params.location); }).join("") +
                  "</select>") +
                '<div class="filter-actions">' +
                  '<button type="submit" class="btn btn-primary">' + esc(t("cars.filters.apply")) + "</button>" +
                  '<button type="button" class="btn btn-outline" id="filters-reset">' + esc(t("cars.filters.reset")) + "</button>" +
                "</div>" +
              "</form>" +
            "</aside>" +

            '<div class="cars-main">' +
              '<div class="results-bar">' +
                '<form id="cars-search" class="flex grow gap-8" role="search" style="max-width:460px">' +
                  '<input type="search" name="q" id="cars-q" placeholder="' + esc(t("cars.searchPh")) + '" value="' + esc(params.q || "") + '" aria-label="' + esc(t("cars.search")) + '" style="height:40px">' +
                  '<button type="submit" class="btn btn-navy btn-sm" aria-label="' + esc(t("cars.search")) + '">' + icon("search") + "</button>" +
                "</form>" +
                '<div class="results-tools">' +
                  '<button type="button" class="btn btn-outline btn-sm filters-mobile-btn" id="filters-open">' + icon("filter") + esc(t("cars.filters.button")) + "</button>" +
                  '<select class="sort-select" id="sort-select" aria-label="' + esc(t("common.sort")) + '">' +
                    option("newest", t("cars.sort.newest"), params.sort) +
                    option("oldest", t("cars.sort.oldest"), params.sort) +
                    option("price-asc", t("cars.sort.priceAsc"), params.sort) +
                    option("price-desc", t("cars.sort.priceDesc"), params.sort) +
                    option("mileage", t("cars.sort.mileage"), params.sort) +
                  "</select>" +
                  '<div class="view-toggle" role="group">' +
                    '<button type="button" data-view="grid" class="' + (params.view === "list" ? "" : "active") + '" aria-label="' + esc(t("cars.view.grid")) + '">' + icon("grid") + "</button>" +
                    '<button type="button" data-view="list" class="' + (params.view === "list" ? "active" : "") + '" aria-label="' + esc(t("cars.view.list")) + '">' + icon("list") + "</button>" +
                  "</div>" +
                "</div>" +
              "</div>" +
              '<div class="results-count" id="results-count" style="margin-bottom:14px">' + resultsLabel(initial.length) + "</div>" +
              '<div class="active-filters" id="active-filters"></div>' +
              '<div class="cars-grid' + (params.view === "list" ? " list-view" : "") + '" id="cars-grid">' +
                shown.map(UI.vehicleCard).join("") +
              "</div>" +
              '<div class="load-more-wrap" id="load-more-wrap"></div>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>";
  }

  function resultsLabel(total) {
    return total === 1 ? esc(t("cars.resultsOne")) : esc(t("cars.results", { n: total }));
  }

  function readForm(form) {
    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      var val = String(el.value || "").trim();
      if (val) data[el.name] = val;
    });
    return data;
  }

  function syncForm(form, s) {
    if (!form) return;
    ["brand", "minPrice", "maxPrice", "minYear", "maxYear", "maxMileage", "fuel", "transmission", "body", "condition", "location"].forEach(function (name) {
      var el = form.elements[name];
      if (el) el.value = s[name] || "";
    });
    var q = document.getElementById("cars-q");
    if (q) q.value = s.q || "";
    var sort = document.getElementById("sort-select");
    if (sort) sort.value = s.sort || "newest";
  }

  function activeFilterList(s) {
    var chips = [];
    function push(key, label) {
      chips.push({ key: key, label: label });
    }
    if (s.q) push("q", "“" + s.q + "”");
    if (s.brand) push("brand", s.brand);
    if (s.fuel) push("fuel", t("common.fuel") + ": " + t("fuel." + s.fuel));
    if (s.transmission) push("transmission", t("transmission." + s.transmission));
    if (s.body) push("body", t("body." + s.body));
    if (s.condition) push("condition", t("condition." + s.condition));
    if (s.location) push("location", t("loc." + s.location));
    if (s.category) {
      var catLabel = s.category === "electric" ? t("cat.electric") : s.category === "luxury" ? t("cat.luxury") : t("body." + s.category);
      push("category", catLabel);
    }
    if (s.minPrice) push("minPrice", t("common.from") + " " + UI.money(s.minPrice));
    if (s.maxPrice) push("maxPrice", t("common.to") + " " + UI.money(s.maxPrice));
    if (s.minYear) push("minYear", t("common.from") + " " + s.minYear);
    if (s.maxYear) push("maxYear", t("common.to") + " " + s.maxYear);
    if (s.maxMileage) push("maxMileage", "≤ " + UI.num(s.maxMileage) + " " + t("common.km"));
    return chips;
  }

  function renderChips(s) {
    var wrap = document.getElementById("active-filters");
    if (!wrap) return;
    var chips = activeFilterList(s);
    wrap.innerHTML = chips.map(function (chip) {
      return '<span class="chip">' + esc(chip.label) +
        '<button type="button" data-remove-filter="' + esc(chip.key) + '" aria-label="' + esc(t("common.remove")) + '">' + icon("close") + "</button></span>";
    }).join("");
  }

  function renderResults(resetShown) {
    var grid = document.getElementById("cars-grid");
    if (!grid) return;
    if (resetShown) state._shown = PAGE_SIZE;
    var shownCount = state._shown || PAGE_SIZE;
    var results = Vehicles.search(state);
    var visible = results.slice(0, shownCount);

    grid.innerHTML = visible.map(UI.vehicleCard).join("");
    var count = document.getElementById("results-count");
    if (count) count.innerHTML = resultsLabel(results.length);

    var wrap = document.getElementById("load-more-wrap");
    if (wrap) {
      if (results.length > visible.length) {
        wrap.innerHTML = '<button type="button" class="btn btn-outline" id="load-more">' + esc(t("cars.loadMore")) + "</button>" +
          '<span class="muted">' + esc(t("cars.shown", { shown: visible.length, total: results.length })) + "</span>";
      } else if (results.length === 0) {
        wrap.innerHTML = "";
      } else {
        wrap.innerHTML = '<span class="muted">' + esc(t("cars.shown", { shown: visible.length, total: results.length })) + "</span>";
      }
    }

    if (!results.length) {
      grid.innerHTML = '<div style="grid-column:1/-1">' + UI.emptyState({
        icon: "search",
        title: t("cars.noResults.title"),
        text: t("cars.noResults.text"),
        button: '<button type="button" class="btn btn-primary" id="empty-reset">' + esc(t("cars.noResults.button")) + "</button>"
      }) + "</div>";
      var emptyReset = document.getElementById("empty-reset");
      if (emptyReset) emptyReset.addEventListener("click", resetAll);
    }

    renderChips(state);
  }

  function pushQuery() {
    if (window.Router) Router.setQuery(state);
  }

  function applyFromForm() {
    var form = document.getElementById("filters-form");
    if (!form) return;
    var data = readForm(form);
    var q = document.getElementById("cars-q");
    var sort = document.getElementById("sort-select");
    if (q && q.value.trim()) data.q = q.value.trim();
    if (sort && sort.value && sort.value !== "newest") data.sort = sort.value;
    if (viewMode !== "grid") data.view = viewMode;
    state = data;
    state._shown = PAGE_SIZE;
    pushQuery();
    renderResults(true);
  }

  function resetAll() {
    state = {};
    viewMode = "grid";
    var form = document.getElementById("filters-form");
    if (form) form.reset();
    var q = document.getElementById("cars-q");
    if (q) q.value = "";
    var sort = document.getElementById("sort-select");
    if (sort) sort.value = "newest";
    var grid = document.getElementById("cars-grid");
    if (grid) grid.classList.remove("list-view");
    document.querySelectorAll("[data-view]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-view") === "grid");
    });
    pushQuery();
    renderResults(true);
  }

  function initCars(params) {
    state = Object.assign({}, params);
    viewMode = params.view === "list" ? "list" : "grid";
    state._shown = PAGE_SIZE;
    var form = document.getElementById("filters-form");
    syncForm(form, state);

    if (form) {
      form.addEventListener("submit", function (e) { e.preventDefault(); applyFromForm(); });
      form.addEventListener("change", function () { applyFromForm(); });
    }

    var search = document.getElementById("cars-search");
    if (search) {
      search.addEventListener("submit", function (e) {
        e.preventDefault();
        applyFromForm();
        var panel = document.getElementById("filters-panel");
        if (panel) panel.classList.remove("open");
      });
    }

    var sort = document.getElementById("sort-select");
    if (sort) sort.addEventListener("change", applyFromForm);

    var q = document.getElementById("cars-q");
    if (q) {
      q.addEventListener("input", UI.debounce(function () { applyFromForm(); }, 450));
    }

    var open = document.getElementById("filters-open");
    var panel = document.getElementById("filters-panel");
    var backdrop = document.getElementById("filters-backdrop");
    var close = document.getElementById("filters-close");
    if (open && panel) open.addEventListener("click", function () {
      panel.classList.add("open");
      if (backdrop) backdrop.classList.add("open");
      document.body.style.overflow = "hidden";
    });
    function closePanel() {
      if (panel) panel.classList.remove("open");
      if (backdrop) backdrop.classList.remove("open");
      document.body.style.overflow = "";
    }
    if (close) close.addEventListener("click", closePanel);
    if (backdrop) backdrop.addEventListener("click", closePanel);

    var resetTop = document.getElementById("filters-reset-top");
    var resetBtn = document.getElementById("filters-reset");
    if (resetTop) resetTop.addEventListener("click", function () { resetAll(); closePanel(); });
    if (resetBtn) resetBtn.addEventListener("click", function () { resetAll(); closePanel(); });

    document.querySelectorAll("[data-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        viewMode = btn.getAttribute("data-view");
        var grid = document.getElementById("cars-grid");
        if (grid) grid.classList.toggle("list-view", viewMode === "list");
        document.querySelectorAll("[data-view]").forEach(function (b) { b.classList.toggle("active", b === btn); });
        if (viewMode === "grid") delete state.view; else state.view = viewMode;
        pushQuery();
      });
    });

    if (!window.__carsClickBound) {
      document.addEventListener("click", onCarsClick);
      window.__carsClickBound = true;
    }
    renderResults(true);
  }

  function onCarsClick(e) {
    var load = e.target.closest("#load-more");
    if (load) {
      state._shown = (state._shown || PAGE_SIZE) + PAGE_SIZE;
      renderResults(false);
      return;
    }
    var chipBtn = e.target.closest("[data-remove-filter]");
    if (chipBtn) {
      var key = chipBtn.getAttribute("data-remove-filter");
      delete state[key];
      state._shown = PAGE_SIZE;
      syncForm(document.getElementById("filters-form"), state);
      pushQuery();
      renderResults(true);
    }
  }

  /* ======================================================================
     VEHICLE DETAILS PAGE
     ====================================================================== */

  function notFoundVehicle() {
    return '<section class="section"><div class="container">' + UI.emptyState({
      icon: "car",
      title: t("vehicle.notFound.title"),
      text: t("vehicle.notFound.text"),
      button: '<a class="btn btn-primary" href="#/cars">' + esc(t("vehicle.notFound.button")) + "</a>"
    }) + "</div></section>";
  }

  function specs(v) {
    var l = UI.labels(v);
    var items = [
      ["calendar", t("common.year"), v.year],
      ["gauge", t("common.mileage"), UI.num(v.mileage) + " " + t("common.km")],
      ["fuel", t("common.fuel"), l.fuel],
      ["gearbox", t("common.transmission"), l.transmission],
      ["car", t("common.body"), l.body],
      ["settings", t("common.engine"), v.engine],
      ["tag", t("common.color"), v.color],
      ["shield", t("common.condition"), l.condition],
      ["location", t("common.location"), l.location],
      ["user", t("common.seller"), v.seller ? (v.seller.type === "dealer" ? t("vehicle.dealer") : t("vehicle.private")) : "—"]
    ];
    return '<div class="spec-grid">' + items.map(function (it) {
      return '<div class="spec-item"><span class="spec-icon">' + UI.icon(it[0]) + "</span><div><span>" + esc(it[1]) + "</span><strong>" + esc(it[2]) + "</strong></div></div>";
    }).join("") + "</div>";
  }

  function gallery(v) {
    var imgs = v.images || [];
    return '<div class="gallery" id="gallery">' +
      '<div class="gallery-main" id="gallery-main" role="button" tabindex="0" aria-label="' + esc(t("vehicle.gallery")) + '">' +
        '<img id="gallery-img" src="' + esc(UI.image(v, 0, 1400)) + '" alt="' + esc(v.year + " " + v.brand + " " + v.model) + '">' +
        '<button type="button" class="gallery-nav prev" id="gallery-prev" aria-label="' + esc(t("common.previous")) + '">' + icon("chevronLeft") + "</button>" +
        '<button type="button" class="gallery-nav next" id="gallery-next" aria-label="' + esc(t("common.next")) + '">' + icon("chevronRight") + "</button>" +
        '<span class="gallery-counter" id="gallery-counter">1 / ' + imgs.length + "</span>" +
      "</div>" +
      '<div class="gallery-thumbs" id="gallery-thumbs">' + imgs.map(function (src, i) {
        return '<button type="button" class="gallery-thumb' + (i === 0 ? " active" : "") + '" data-index="' + i + '" aria-label="' + esc(t("vehicle.gallery") + " " + (i + 1)) + '">' +
          '<img src="' + esc(UI.image(v, i, 300)) + '" alt="" loading="lazy"></button>';
      }).join("") + "</div>" +
    "</div>";
  }

  function sellerCard(v) {
    var s = v.seller || {};
    var rating = Number(s.rating) || 4.8;
    var starHtml = "";
    for (var i = 0; i < 5; i++) starHtml += icon("star");
    var tel = String(s.phone || "").replace(/[^\d+]/g, "");
    var wa = String(s.phone || "").replace(/\D/g, "");
    return '<div class="seller-card">' +
      '<div class="seller-card-head">' + UI.avatar({ name: s.name }) +
        "<div><strong>" + esc(s.name || "AURUM seller") + "</strong><span>" + esc(s.type === "dealer" ? t("vehicle.dealer") : t("vehicle.private")) + "</span></div>" +
      "</div>" +
      '<div class="rating-row" style="margin-bottom:12px"><span class="stars">' + starHtml + "</span><strong style=\"color:var(--ink)\">" + rating.toFixed(1) + "</strong><span>· " + esc(t("vehicle.verified")) + "</span></div>" +
      '<div class="seller-meta">' +
        '<div class="seller-meta-row">' + icon("calendar") + esc(t("vehicle.memberSince", { year: s.since || 2020 })) + "</div>" +
        '<div class="seller-meta-row">' + icon("clock") + esc(t("vehicle.responseTime")) + "</div>" +
        '<div class="seller-meta-row">' + icon("location") + esc(UI.labels(v).location) + "</div>" +
      "</div>" +
      '<a class="btn btn-primary" href="tel:' + esc(tel) + '">' + icon("phone") + esc(t("vehicle.call")) + "</a>" +
      '<div style="display:flex;gap:8px;margin-top:9px">' +
        '<a class="btn btn-outline" style="flex:1" href="https://wa.me/' + esc(wa) + '?text=' + encodeURIComponent("Hello, I'm interested in the " + v.year + " " + v.brand + " " + v.model) + '" target="_blank" rel="noopener">' + icon("whatsapp") + esc(t("vehicle.whatsapp")) + "</a>" +
      "</div>" +
    "</div>";
  }

  function vehiclePage(params, routeId) {
    var id = routeId || params.id;
    var v = Vehicles.getById(id);
    if (!v) return notFoundVehicle();

    var l = UI.labels(v);
    var fav = Vehicles.isFavorite(v.id);
    var sold = v.status === "sold";
    var similar = Vehicles.similar(v, 3);
    var features = (v.features || []).map(function (f) {
      return '<span class="feature-item">' + icon("check") + esc(I18N.has("feat." + f) ? t("feat." + f) : f) + "</span>";
    }).join("");

    return '' +
      '<section class="section-sm" style="padding-top:26px">' +
        '<div class="container">' +
          '<nav class="breadcrumb breadcrumb-light" aria-label="Breadcrumb">' +
            '<a href="#/home">' + esc(t("vehicle.home")) + "</a>" + icon("chevronRight") +
            '<a href="#/cars">' + esc(t("vehicle.cars")) + "</a>" + icon("chevronRight") +
            "<span>" + esc(v.brand + " " + v.model) + "</span>" +
          "</nav>" +

          (sold ? '<div class="notice" style="margin-bottom:22px">' + icon("info") + "<span>" + esc(t("vehicle.soldNotice")) + "</span></div>" : "") +

          '<div class="vehicle-head">' +
            "<div>" +
              '<div class="car-badges" style="position:static;margin-bottom:10px">' +
                (v.featured ? '<span class="badge badge-navy">' + esc(t("common.featured")) + "</span>" : "") +
                (v.condition === "certified" ? '<span class="badge badge-green">' + esc(t("common.certified")) + "</span>" : "") +
                (sold ? '<span class="badge badge-red">' + esc(t("common.sold")) + "</span>" : '<span class="badge badge-gray">' + esc(l.condition) + "</span>") +
              "</div>" +
              "<h1>" + esc(v.year + " " + v.brand + " " + v.model) + "</h1>" +
              '<span class="vehicle-loc">' + icon("location") + esc(l.location) + " · " + esc(t("vehicle.views", { n: UI.num(Vehicles.totalViews(v)) })) + "</span>" +
            "</div>" +
            '<div class="vehicle-head-actions">' +
              '<button type="button" class="btn btn-outline js-fav ' + (fav ? "active" : "") + '" data-fav="' + esc(v.id) + '" aria-pressed="' + (fav ? "true" : "false") + '">' + icon("heart") + '<span data-fav-label>' + esc(fav ? t("vehicle.saved") : t("vehicle.save")) + "</span></button>" +
              '<button type="button" class="btn btn-outline" id="share-btn">' + icon("share") + esc(t("vehicle.share")) + "</button>" +
            "</div>" +
          "</div>" +

          '<div class="vehicle-layout">' +
            "<div>" +
              gallery(v) +
              '<div class="detail-card" style="margin-top:20px">' +
                "<h2>" + esc(t("vehicle.specs")) + "</h2>" + specs(v) +
              "</div>" +
              '<div class="detail-card">' +
                "<h2>" + esc(t("vehicle.description")) + "</h2>" +
                "<p>" + esc(UI.buildDescription(v)) + "</p>" +
              "</div>" +
              (features ? '<div class="detail-card"><h2>' + esc(t("vehicle.features")) + '</h2><div class="feature-grid">' + features + "</div></div>" : "") +
              '<div class="detail-card">' +
                "<h2>" + esc(t("vehicle.location")) + "</h2>" +
                '<div style="display:flex;align-items:center;gap:14px;padding:18px;border:1px solid var(--line);border-radius:14px;background:var(--bg-soft)">' +
                  '<span class="spec-icon" style="width:46px;height:46px">' + icon("location") + "</span>" +
                  "<div><strong style=\"color:var(--ink)\">" + esc(l.location) + "</strong><br><span class=\"small muted\">" + esc(t("footer.address")) + "</span></div>" +
                  '<a class="btn btn-outline btn-sm" style="margin-inline-start:auto" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(l.location + " UAE") + '">' + esc(t("common.view")) + "</a>" +
                "</div>" +
              "</div>" +
            "</div>" +

            '<aside class="vehicle-side">' +
              '<div class="price-card">' +
                '<span class="price-kicker">' + esc(t("vehicle.priceLabel")) + "</span>" +
                '<strong class="price-value">' + esc(UI.money(v.price)) + "</strong>" +
                '<span class="price-note">' + esc(t("vehicle.priceNote")) + "</span>" +
                '<div class="price-actions">' +
                  (sold
                    ? '<button type="button" class="btn btn-outline" disabled>' + esc(t("common.sold")) + "</button>"
                    : '<button type="button" class="btn btn-primary" id="contact-seller">' + icon("message") + esc(t("vehicle.contact")) + "</button>") +
                  '<a class="btn btn-navy" href="tel:' + esc(String((v.seller || {}).phone || "").replace(/[^\d+]/g, "")) + '">' + icon("phone") + esc(t("vehicle.call")) + "</a>" +
                "</div>" +
                '<div class="price-secondary">' +
                  '<a class="btn btn-outline btn-sm" href="https://wa.me/' + esc(String((v.seller || {}).phone || "").replace(/\D/g, "")) + '" target="_blank" rel="noopener">' + icon("whatsapp") + esc(t("vehicle.whatsapp")) + "</a>" +
                  '<button type="button" class="btn btn-outline btn-sm" id="test-drive">' + icon("calendar") + esc(t("vehicle.testDrive")) + "</button>" +
                "</div>" +
              "</div>" +
              sellerCard(v) +
              '<div class="safety-card">' +
                "<h3>" + icon("shield") + esc(t("vehicle.safety")) + "</h3>" +
                "<ul>" +
                  "<li>" + icon("check") + esc(t("vehicle.safety.1")) + "</li>" +
                  "<li>" + icon("check") + esc(t("vehicle.safety.2")) + "</li>" +
                  "<li>" + icon("check") + esc(t("vehicle.safety.3")) + "</li>" +
                "</ul>" +
              "</div>" +
            "</aside>" +
          "</div>" +
        "</div>" +
      "</section>" +
      (similar.length ? '<section class="section section-alt"><div class="container">' +
        '<div class="section-head"><span class="eyebrow">' + esc(t("vehicle.similar")) + "</span><h2 class=\"section-title\">" + esc(t("vehicle.similar")) + "</h2><p class=\"section-sub\">" + esc(t("vehicle.similarSub")) + "</p></div>" +
        '<div class="cars-grid">' + similar.map(UI.vehicleCard).join("") + "</div>" +
      "</div></section>" : "");
  }

  function initVehicle(params, routeId) {
    var v = Vehicles.getById(routeId || params.id);
    if (!v) return;
    Vehicles.bumpViews(v.id);

    var images = v.images || [];
    var index = 0;
    var main = document.getElementById("gallery-img");
    var counter = document.getElementById("gallery-counter");

    function show(i) {
      index = (i + images.length) % images.length;
      if (main) main.src = UI.image(v, index, 1400);
      if (counter) counter.textContent = (index + 1) + " / " + images.length;
      document.querySelectorAll(".gallery-thumb").forEach(function (th) {
        th.classList.toggle("active", Number(th.getAttribute("data-index")) === index);
      });
    }

    var prev = document.getElementById("gallery-prev");
    var next = document.getElementById("gallery-next");
    if (prev) prev.addEventListener("click", function (e) { e.stopPropagation(); show(index - 1); });
    if (next) next.addEventListener("click", function (e) { e.stopPropagation(); show(index + 1); });

    document.querySelectorAll(".gallery-thumb").forEach(function (th) {
      th.addEventListener("click", function () { show(Number(th.getAttribute("data-index"))); });
    });

    var mainBox = document.getElementById("gallery-main");
    if (mainBox) {
      mainBox.addEventListener("click", function () { openLightbox(v, index); });
      mainBox.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(v, index); }
        if (e.key === "ArrowLeft") show(index - 1);
        if (e.key === "ArrowRight") show(index + 1);
      });
    }

    var share = document.getElementById("share-btn");
    if (share) share.addEventListener("click", function () { UI.share(v); });

    var contact = document.getElementById("contact-seller");
    if (contact) contact.addEventListener("click", function () { openContact(v); });
    var test = document.getElementById("test-drive");
    if (test) test.addEventListener("click", function () { openContact(v, true); });
  }

  function openLightbox(v, startIndex) {
    var images = v.images || [];
    var index = startIndex || 0;
    var m = UI.modal({
      size: "lightbox",
      body: '<div style="position:relative"><img id="lb-img" src="' + esc(UI.image(v, index, 1600)) + '" alt="">' +
        '<button type="button" class="lightbox-nav prev" id="lb-prev" aria-label="' + esc(t("common.previous")) + '">' + icon("chevronLeft") + "</button>" +
        '<button type="button" class="lightbox-nav next" id="lb-next" aria-label="' + esc(t("common.next")) + '">' + icon("chevronRight") + "</button></div>",
      onMount: function (el) {
        var img = el.querySelector("#lb-img");
        function show(i) {
          index = (i + images.length) % images.length;
          img.src = UI.image(v, index, 1600);
        }
        el.querySelector("#lb-prev").addEventListener("click", function (e) { e.stopPropagation(); show(index - 1); });
        el.querySelector("#lb-next").addEventListener("click", function (e) { e.stopPropagation(); show(index + 1); });
      }
    });
    return m;
  }

  function openContact(v, testDrive) {
    var user = Auth.currentUser();
    var defaultMsg = t("vehicle.contactModal.messageDefault", { car: v.year + " " + v.brand + " " + v.model });
    if (testDrive) defaultMsg = defaultMsg + " I'd like to book a test drive.";
    var body =
      '<form id="contact-form" novalidate>' +
        '<div class="error-banner hidden"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><span></span></div>' +
        '<div class="form-grid">' +
          '<div class="field" data-field="cname"><label for="c-name">' + esc(t("vehicle.contactModal.name")) + ' <span class="req">*</span></label><input id="c-name" value="' + esc(user ? user.name : "") + '"><p class="field-error"></p></div>' +
          '<div class="field" data-field="cphone"><label for="c-phone">' + esc(t("vehicle.contactModal.phone")) + ' <span class="req">*</span></label><input id="c-phone" type="tel" value="' + esc(user ? user.phone : "") + '" dir="ltr"><p class="field-error"></p></div>' +
        "</div>" +
        '<div class="field" data-field="cemail"><label for="c-email">' + esc(t("vehicle.contactModal.email")) + '</label><input id="c-email" type="email" value="' + esc(user ? user.email : "") + '" dir="ltr"><p class="field-error"></p></div>' +
        '<div class="field" data-field="cmessage"><label for="c-message">' + esc(t("vehicle.contactModal.message")) + ' <span class="req">*</span></label><textarea id="c-message" rows="4">' + esc(defaultMsg) + "</textarea><p class=\"field-error\"></p></div>" +
      "</form>";

    function setCErr(name, msg) {
      var f = document.querySelector('#contact-form [data-field="' + name + '"]');
      if (!f) return;
      f.classList.add("invalid");
      var e = f.querySelector(".field-error");
      if (e) e.textContent = msg;
    }

    var m = UI.modal({
      title: t("vehicle.contactModal.title"),
      subtitle: v.year + " " + v.brand + " " + v.model,
      body: body,
      size: "lg",
      footer: '<button type="button" class="btn btn-outline" data-modal-close>' + esc(t("common.cancel")) + "</button>" +
        '<button type="submit" form="contact-form" class="btn btn-primary" id="contact-submit">' + esc(t("vehicle.contactModal.submit")) + "</button>"
    });

    var form = m.el.querySelector("#contact-form");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.querySelectorAll(".field.invalid").forEach(function (f) { f.classList.remove("invalid"); });
      form.querySelectorAll(".field-error").forEach(function (x) { x.textContent = ""; });
      var name = form.querySelector("#c-name").value.trim();
      var phone = form.querySelector("#c-phone").value.trim();
      var email = form.querySelector("#c-email").value.trim();
      var message = form.querySelector("#c-message").value.trim();
      var bad = false;
      if (!name) { setCErr("cname", t("auth.errors.nameRequired")); bad = true; }
      if (!phone) { setCErr("cphone", t("auth.errors.phoneRequired")); bad = true; }
      else if (!Auth.validPhone(phone)) { setCErr("cphone", t("auth.errors.phoneInvalid")); bad = true; }
      if (email && !Auth.validEmail(email)) { setCErr("cemail", t("auth.errors.emailInvalid")); bad = true; }
      if (!message) { setCErr("cmessage", t("common.required")); bad = true; }
      if (bad) return;

      saveContactMessage(v, { name: name, phone: phone, email: email, message: message });
      UI.toast(t("vehicle.contactModal.success"), "success");
      m.close();
    });
  }

  function saveContactMessage(v, data) {
    var uid = Vehicles.uid();
    var threads = Store.getThreads(uid);
    var now = Date.now();
    var existing = threads.filter(function (th) { return String(th.vehicleId) === String(v.id); })[0];
    var newMessages = [
      { from: "me", text: data.message, time: now },
      { from: "seller", text: t("msg.autoReply"), time: now + 1 }
    ];
    if (existing) {
      existing.messages = existing.messages.concat(newMessages);
      existing.updated = now;
      existing.unread = false;
    } else {
      threads.unshift({
        id: "th-" + now,
        vehicleId: v.id,
        sellerName: (v.seller && v.seller.name) || "AURUM seller",
        sellerType: (v.seller && v.seller.type) || "dealer",
        updated: now,
        unread: false,
        messages: newMessages
      });
    }
    Store.saveThreads(uid, threads);
    Store.addContact({
      vehicleId: v.id, name: data.name, phone: data.phone, email: data.email,
      message: data.message, createdAt: now
    });
  }

  Pages.cars = { render: carsPage, init: initCars, meta: "meta.cars.title" };
  Pages.vehicle = { render: vehiclePage, init: initVehicle, meta: "meta.vehicle.title" };
})();
