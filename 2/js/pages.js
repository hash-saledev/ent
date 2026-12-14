(function () {
  "use strict";

  window.Pages = window.Pages || {};

  function esc(s) { return UI.esc(s); }
  function t(k, v) { return I18N.t(k, v); }
  function icon(n, c) { return UI.icon(n, c); }

  function pageHero(title, subtitle, kicker, extra) {
    return '<section class="page-hero">' +
      '<div class="container">' +
        (kicker ? '<span class="eyebrow">' + esc(kicker) + "</span>" : "") +
        "<h1>" + esc(title) + "</h1>" +
        (subtitle ? "<p>" + esc(subtitle) + "</p>" : "") +
        (extra || "") +
      "</div>" +
    "</section>";
  }

  /* ---------- Home ---------- */

  function renderHome() {
    var featured = Vehicles.featured(6);
    var recent = Vehicles.recent(3);
    var counts = Vehicles.categoryCounts();
    var total = Vehicles.getAll().length;

    var brandOptions = '<option value="">' + esc(t("home.search.make")) + "</option>" +
      CAR_DATA.brands.map(function (b) { return '<option value="' + esc(b.name) + '">' + esc(b.name) + "</option>"; }).join("");
    var bodyOptions = '<option value="">' + esc(t("home.search.body")) + "</option>" +
      CAR_DATA.bodies.map(function (b) { return '<option value="' + esc(b) + '">' + esc(t("body." + b)) + "</option>"; }).join("");
    var priceOptions = '<option value="">' + esc(t("home.search.priceAny")) + "</option>" +
      [100000, 150000, 200000, 300000, 500000].map(function (p) {
        return '<option value="' + p + '">≤ ' + esc(UI.money(p)) + "</option>";
      }).join("");
    var locOptions = '<option value="">' + esc(t("home.search.location")) + "</option>" +
      CAR_DATA.locations.map(function (l) { return '<option value="' + esc(l) + '">' + esc(t("loc." + l)) + "</option>"; }).join("");

    var catIcons = { sedan: "car", suv: "car", coupe: "spark", hatchback: "car", sports: "trend", electric: "bolt", luxury: "award" };

    var brandsHTML = CAR_DATA.brands.map(function (b) {
      return '<a class="brand-tile" href="#/cars?brand=' + encodeURIComponent(b.name) + '">' +
        '<span class="brand-monogram">' + esc(b.monogram) + "</span>" +
        '<span class="brand-label">' + esc(b.name) + "</span>" +
      "</a>";
    }).join("");

    var catsHTML = CAR_DATA.categories.map(function (c) {
      var href = (c === "electric" || c === "luxury") ? "#/cars?category=" + c : "#/cars?body=" + c + "&category=" + c;
      return '<a class="cat-card" href="' + href + '">' +
        '<span class="cat-icon">' + icon(catIcons[c] || "car") + "</span>" +
        "<h3>" + esc(t("cat." + c)) + "</h3>" +
        "<p>" + esc(t("cat." + c + ".desc")) + "</p>" +
        '<span class="cat-count">' + esc(counts[c] || 0) + " " + esc(t("common.results")) + "</span>" +
      "</a>";
    }).join("");

    var why = [1, 2, 3, 4].map(function (i) {
      var icons = ["shield", "wallet", "users", "message"];
      return '<div class="why-card"><span class="why-icon">' + icon(icons[i - 1]) + "</span>" +
        "<h3>" + esc(t("home.why." + i + ".title")) + "</h3>" +
        "<p>" + esc(t("home.why." + i + ".text")) + "</p></div>";
    }).join("");

    var steps = [1, 2, 3].map(function (i) {
      return '<div class="step"><span class="step-num">' + i + "</span>" +
        "<h3>" + esc(t("home.how." + i + ".title")) + "</h3>" +
        "<p>" + esc(t("home.how." + i + ".text")) + "</p></div>";
    }).join("");

    var testi = [1, 2, 3].map(function (i) {
      var name = t("testi." + i + ".name");
      return '<div class="testi-card">' +
        '<div class="testi-stars">' + icon("star") + icon("star") + icon("star") + icon("star") + icon("star") + "</div>" +
        '<p class="testi-text">' + esc(t("testi." + i + ".text")) + "</p>" +
        '<div class="testi-person">' +
          '<span class="avatar">' + esc(UI.initials(name)) + "</span>" +
          "<div><strong>" + esc(name) + "</strong><span>" + esc(t("testi." + i + ".role")) + "</span></div>" +
        "</div>" +
      "</div>";
    }).join("");

    return '' +
      '<section class="hero">' +
        '<div class="hero-bg" style="background-image:url(\'' + CAR_DATA.heroImage + '\')"></div>' +
        '<div class="container hero-inner">' +
          '<div class="hero-content">' +
            '<span class="eyebrow">' + esc(t("home.hero.kicker")) + "</span>" +
            "<h1>" + esc(t("home.hero.title")) + "</h1>" +
            '<p class="hero-sub">' + esc(t("home.hero.subtitle")) + "</p>" +
            '<div class="hero-actions">' +
              '<a class="btn btn-primary btn-lg" href="#/cars">' + esc(t("home.hero.browse")) + icon("arrowRight") + "</a>" +
              '<a class="btn btn-outline-light btn-lg" href="#/sell">' + esc(t("home.hero.sell")) + "</a>" +
            "</div>" +
            '<div class="hero-trust">' +
              '<span class="hero-trust-item">' + icon("shield") + esc(t("home.hero.trust1")) + "</span>" +
              '<span class="hero-trust-item">' + icon("checkCircle") + esc(t("home.hero.trust2")) + "</span>" +
              '<span class="hero-trust-item">' + icon("wallet") + esc(t("home.hero.trust3")) + "</span>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<div class="container">' +
        '<div class="search-panel">' +
          '<div class="search-panel-head">' +
            "<h2>" + esc(t("home.search.title")) + "</h2>" +
            '<a href="#/cars">' + esc(t("home.search.advanced")) + icon("arrowRight") + "</a>" +
          "</div>" +
          '<form class="search-form" id="hero-search" novalidate>' +
            '<div class="field"><label for="hs-brand">' + esc(t("common.brand")) + '</label><select id="hs-brand" name="brand">' + brandOptions + "</select></div>" +
            '<div class="field"><label for="hs-body">' + esc(t("common.body")) + '</label><select id="hs-body" name="body">' + bodyOptions + "</select></div>" +
            '<div class="field"><label for="hs-price">' + esc(t("home.search.price")) + '</label><select id="hs-price" name="maxPrice">' + priceOptions + "</select></div>" +
            '<div class="field"><label for="hs-location">' + esc(t("common.location")) + '</label><select id="hs-location" name="location">' + locOptions + "</select></div>" +
            '<button type="submit" class="btn btn-primary">' + icon("search") + esc(t("home.search.button")) + "</button>" +
          "</form>" +
        "</div>" +
      "</div>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head split">' +
            '<div><span class="eyebrow">' + esc(t("home.featured.kicker")) + "</span>" +
            '<h2 class="section-title">' + esc(t("home.featured.title")) + "</h2>" +
            '<p class="section-sub">' + esc(t("home.featured.subtitle")) + "</p></div>" +
            '<a class="btn btn-outline btn-sm" href="#/cars?sort=price-desc">' + esc(t("common.viewAll")) + icon("arrowRight") + "</a>" +
          "</div>" +
          '<div class="cars-grid">' + featured.map(UI.vehicleCard).join("") + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section-alt">' +
        '<div class="container">' +
          '<div class="section-head"><div>' +
            '<span class="eyebrow">' + esc(t("home.categories.kicker")) + "</span>" +
            '<h2 class="section-title">' + esc(t("home.categories.title")) + "</h2>" +
            '<p class="section-sub">' + esc(t("home.categories.subtitle")) + "</p>" +
          "</div></div>" +
          '<div class="cat-grid">' + catsHTML + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head"><div>' +
            '<span class="eyebrow">' + esc(t("home.recent.kicker")) + "</span>" +
            '<h2 class="section-title">' + esc(t("home.recent.title")) + "</h2>" +
            '<p class="section-sub">' + esc(t("home.recent.subtitle")) + "</p>" +
          "</div></div>" +
          '<div class="cars-grid">' + recent.map(UI.vehicleCard).join("") + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section-alt">' +
        '<div class="container">' +
          '<div class="section-head"><div>' +
            '<span class="eyebrow">' + esc(t("home.brands.kicker")) + "</span>" +
            '<h2 class="section-title">' + esc(t("home.brands.title")) + "</h2>" +
            '<p class="section-sub">' + esc(t("home.brands.subtitle")) + "</p>" +
          "</div></div>" +
          '<div class="brands-grid">' + brandsHTML + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head center">' +
            '<span class="eyebrow">' + esc(t("home.why.kicker")) + "</span>" +
            '<h2 class="section-title">' + esc(t("home.why.title")) + "</h2>" +
            '<p class="section-sub">' + esc(t("home.why.subtitle")) + "</p>" +
          "</div>" +
          '<div class="why-grid">' + why + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section-alt">' +
        '<div class="container">' +
          '<div class="section-head center">' +
            '<span class="eyebrow">' + esc(t("home.how.kicker")) + "</span>" +
            '<h2 class="section-title">' + esc(t("home.how.title")) + "</h2>" +
            '<p class="section-sub">' + esc(t("home.how.subtitle")) + "</p>" +
          "</div>" +
          '<div class="steps-grid">' + steps + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="stats-band">' +
        '<div class="container">' +
          '<div class="stats-inner">' +
            '<div class="stat-block"><span class="stat-num">' + UI.num(total) + '+</span><span class="stat-label">' + esc(t("home.stats.cars")) + "</span></div>" +
            '<div class="stat-block"><span class="stat-num">40+</span><span class="stat-label">' + esc(t("home.stats.dealers")) + "</span></div>" +
            '<div class="stat-block"><span class="stat-num">12K+</span><span class="stat-label">' + esc(t("home.stats.customers")) + "</span></div>" +
            '<div class="stat-block"><span class="stat-num">7</span><span class="stat-label">' + esc(t("home.stats.cities")) + "</span></div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head center">' +
            '<span class="eyebrow">' + esc(t("home.testimonials.kicker")) + "</span>" +
            '<h2 class="section-title">' + esc(t("home.testimonials.title")) + "</h2>" +
            '<p class="section-sub">' + esc(t("home.testimonials.subtitle")) + "</p>" +
          "</div>" +
          '<div class="testi-grid">' + testi + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="cta-band">' +
        '<div class="container">' +
          '<div class="cta-inner">' +
            '<div><span class="eyebrow">' + esc(t("home.cta.kicker")) + "</span>" +
            "<h2>" + esc(t("home.cta.title")) + "</h2>" +
            "<p>" + esc(t("home.cta.text")) + "</p></div>" +
            '<div class="cta-actions">' +
              '<a class="btn btn-primary btn-lg" href="#/sell">' + esc(t("home.cta.button")) + "</a>" +
              '<a class="btn btn-outline-light btn-lg" href="#/contact">' + esc(t("home.cta.secondary")) + "</a>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>";
  }

  function initHome() {
    var form = document.getElementById("hero-search");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = [];
      ["brand", "body", "maxPrice", "location"].forEach(function (key) {
        var val = form.elements[key].value;
        if (val) q.push(encodeURIComponent(key) + "=" + encodeURIComponent(val));
      });
      Router.go("/cars" + (q.length ? "?" + q.join("&") : ""));
    });
  }

  /* ---------- About ---------- */

  function renderAbout() {
    var points = [1, 2, 3, 4].map(function (i) {
      return '<div class="about-point">' + icon("checkCircle") + "<span>" + esc(t("about.trust." + i)) + "</span></div>";
    }).join("");

    var values = [
      ["shield", 1],
      ["eye", 2],
      ["heart", 3]
    ].map(function (v) {
      return '<div class="value-card">' +
        '<span class="why-icon">' + icon(v[0]) + "</span>" +
        "<h3>" + esc(t("about.values." + v[1] + ".title")) + "</h3>" +
        "<p>" + esc(t("about.values." + v[1] + ".text")) + "</p>" +
      "</div>";
    }).join("");

    return pageHero(t("about.title"), t("about.lead"), t("about.kicker")) +
      '<section class="section">' +
        '<div class="container">' +
          '<div class="about-split">' +
            '<div class="about-media">' +
              '<img src="' + CAR_DATA.aboutImage + '" alt="' + esc(t("about.mediaCaption")) + '" loading="lazy">' +
              '<div class="about-media-badge"><div><strong>' + esc(t("about.badgeValue")) + '</strong><span>' + esc(t("about.badgeLabel")) + "</span></div></div>" +
            "</div>" +
            "<div>" +
              '<span class="eyebrow">' + esc(t("about.kicker")) + "</span>" +
              '<h2 class="section-title">' + esc(t("about.story.title")) + "</h2>" +
              '<p class="section-sub" style="margin-bottom:14px">' + esc(t("about.story.p1")) + "</p>" +
              '<p class="section-sub" style="margin-bottom:14px">' + esc(t("about.story.p2")) + "</p>" +
              '<p class="section-sub">' + esc(t("about.story.p3")) + "</p>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section-alt">' +
        '<div class="container">' +
          '<div class="section-head center">' +
            '<span class="eyebrow">' + esc(t("brand.name")) + "</span>" +
            '<h2 class="section-title">' + esc(t("about.mission.title")) + "</h2>" +
            '<p class="section-sub">' + esc(t("about.mission.text")) + "</p>" +
          "</div>" +
          '<div class="values-grid" style="margin-top:34px">' + values + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="about-split">' +
            "<div>" +
              '<span class="eyebrow">' + esc(t("about.trust.title")) + "</span>" +
              '<h2 class="section-title">' + esc(t("about.trust.title")) + "</h2>" +
              '<p class="section-sub">' + esc(t("about.trust.text")) + "</p>" +
              '<div class="about-points">' + points + "</div>" +
            "</div>" +
            '<div class="about-media">' +
              '<img src="' + CAR_DATA.heroImageAlt + '" alt="' + esc(t("brand.name")) + '" loading="lazy">' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="cta-band">' +
        '<div class="container">' +
          '<div class="cta-inner">' +
            '<div><span class="eyebrow">' + esc(t("brand.name")) + "</span>" +
            "<h2>" + esc(t("about.cta.title")) + "</h2>" +
            "<p>" + esc(t("about.cta.text")) + "</p></div>" +
            '<div class="cta-actions">' +
              '<a class="btn btn-primary btn-lg" href="#/cars">' + esc(t("about.cta.browse")) + "</a>" +
              '<a class="btn btn-outline-light btn-lg" href="#/contact">' + esc(t("about.cta.contact")) + "</a>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>";
  }

  /* ---------- Contact ---------- */

  function renderContact() {
    var subjects = ["general", "sales", "selling", "support"].map(function (s) {
      return '<option value="' + s + '">' + esc(t("contact.form.subject." + s)) + "</option>";
    }).join("");

    return pageHero(t("contact.title"), t("contact.subtitle"), t("contact.kicker")) +
      '<section class="section">' +
        '<div class="container">' +
          '<div class="contact-grid">' +
            "<div>" +
              '<h2 class="section-title" style="font-size:1.35rem">' + esc(t("contact.info.title")) + "</h2>" +
              '<div class="contact-cards">' +
                '<div class="contact-card"><span class="contact-card-icon">' + icon("mail") + '</span><div><h3>' + esc(t("contact.info.email")) + '</h3><a href="mailto:hello@aurum.ae" dir="ltr">hello@aurum.ae</a></div></div>' +
                '<div class="contact-card"><span class="contact-card-icon">' + icon("phone") + '</span><div><h3>' + esc(t("contact.info.phone")) + '</h3><a href="tel:+97145550182" dir="ltr">+971 4 555 0182</a></div></div>' +
                '<div class="contact-card"><span class="contact-card-icon">' + icon("location") + '</span><div><h3>' + esc(t("contact.info.address")) + "</h3><p>" + esc(t("contact.info.addressValue")) + "</p></div></div>" +
                '<div class="contact-card"><span class="contact-card-icon">' + icon("clock") + '</span><div><h3>' + esc(t("contact.info.hours")) + "</h3><p>" + esc(t("contact.info.hoursValue")) + '</p></div></div>' +
              "</div>" +
              '<p class="field-hint" style="margin-top:14px">' + esc(t("contact.info.note")) + "</p>" +
              '<div class="panel" style="margin-top:20px"><div class="panel-body">' +
                "<h3 style=\"font-size:.98rem;margin-bottom:6px\">" + esc(t("contact.faq.title")) + "</h3>" +
                '<p style="color:var(--muted);font-size:.84rem;margin-bottom:12px">' + esc(t("contact.faq.text")) + "</p>" +
                '<a class="btn btn-outline btn-sm" href="#/faq">' + esc(t("contact.faq.button")) + "</a>" +
              "</div></div>" +
            "</div>" +
            '<div class="form-card">' +
              '<div class="form-section-head"><h3>' + esc(t("contact.form.title")) + "</h3></div>" +
              '<form id="contact-form" novalidate>' +
                '<div class="success-banner hidden"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></svg><span></span></div>' +
                '<div class="form-grid">' +
                  '<div class="field" data-field="name"><label for="ct-name">' + esc(t("contact.form.name")) + ' <span class="req">*</span></label>' +
                    '<input id="ct-name" name="name" type="text" autocomplete="name"><p class="field-error"></p></div>' +
                  '<div class="field" data-field="email"><label for="ct-email">' + esc(t("contact.form.email")) + ' <span class="req">*</span></label>' +
                    '<input id="ct-email" name="email" type="email" autocomplete="email" dir="ltr"><p class="field-error"></p></div>' +
                  '<div class="field" data-field="phone"><label for="ct-phone">' + esc(t("contact.form.phone")) + '</label>' +
                    '<input id="ct-phone" name="phone" type="tel" autocomplete="tel" dir="ltr"><p class="field-error"></p></div>' +
                  '<div class="field" data-field="subject"><label for="ct-subject">' + esc(t("contact.form.subject")) + '</label>' +
                    '<select id="ct-subject" name="subject">' + subjects + '</select><p class="field-error"></p></div>' +
                  '<div class="field span-2" data-field="message"><label for="ct-message">' + esc(t("contact.form.message")) + ' <span class="req">*</span></label>' +
                    '<textarea id="ct-message" name="message" rows="5" placeholder="' + esc(t("contact.form.messagePh")) + '"></textarea><p class="field-error"></p></div>' +
                "</div>" +
                '<button type="submit" class="btn btn-primary btn-lg" id="contact-submit">' + icon("mail") + esc(t("contact.form.submit")) + "</button>" +
              "</form>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>";
  }

  function setFieldError(form, name, msg) {
    var field = form.querySelector('[data-field="' + name + '"]');
    if (!field) return;
    field.classList.add("invalid");
    var err = field.querySelector(".field-error");
    if (err) err.textContent = msg;
  }

  function initContact() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.querySelectorAll(".field.invalid").forEach(function (f) { f.classList.remove("invalid"); });
      form.querySelectorAll(".field-error").forEach(function (x) { x.textContent = ""; });
      var success = form.querySelector(".success-banner");
      if (success) success.classList.add("hidden");

      var data = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        subject: form.elements.subject.value,
        message: form.elements.message.value.trim()
      };
      var bad = false;
      if (!data.name) { setFieldError(form, "name", t("auth.errors.nameRequired")); bad = true; }
      if (!data.email) { setFieldError(form, "email", t("auth.errors.emailRequired")); bad = true; }
      else if (!Auth.validEmail(data.email)) { setFieldError(form, "email", t("auth.errors.emailInvalid")); bad = true; }
      if (data.phone && !Auth.validPhone(data.phone)) { setFieldError(form, "phone", t("auth.errors.phoneInvalid")); bad = true; }
      if (!data.message) { setFieldError(form, "message", t("contact.form.error")); bad = true; }
      else if (data.message.length < 10) { setFieldError(form, "message", t("form.errors.description")); bad = true; }
      if (bad) return;

      var btn = document.getElementById("contact-submit");
      UI.setButtonLoading(btn, true, t("common.sending"));
      setTimeout(function () {
        Store.addContact(Object.assign({ time: Date.now() }, data));
        UI.setButtonLoading(btn, false);
        form.reset();
        if (success) {
          success.classList.remove("hidden");
          var span = success.querySelector("span");
          if (span) span.textContent = t("contact.form.success");
          success.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        UI.toast(t("contact.form.success"), "success");
      }, 420);
    });
  }

  /* ---------- FAQ ---------- */

  function renderFaq() {
    var items = [1, 2, 3, 4, 5, 6, 7, 8].map(function (i, idx) {
      return '<div class="accordion-item' + (idx === 0 ? " open" : "") + '">' +
        '<button type="button" class="accordion-trigger" aria-expanded="' + (idx === 0 ? "true" : "false") + '">' +
          "<span>" + esc(t("faq.q" + i)) + "</span>" + icon("chevronDown") +
        "</button>" +
        '<div class="accordion-panel"><div><p>' + esc(t("faq.a" + i)) + "</p></div></div>" +
      "</div>";
    }).join("");

    return pageHero(t("faq.title"), t("faq.subtitle"), t("faq.kicker")) +
      '<section class="section">' +
        '<div class="container" style="max-width:900px">' +
          '<div class="accordion" id="faq-accordion">' + items + "</div>" +
          '<div class="panel" style="margin-top:26px"><div class="panel-body" style="display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap">' +
            "<div><h3 style=\"font-size:1.05rem;margin-bottom:5px\">" + esc(t("faq.contact.title")) + "</h3>" +
            '<p style="color:var(--muted);font-size:.86rem">' + esc(t("faq.contact.text")) + "</p></div>" +
            '<a class="btn btn-primary" href="#/contact">' + icon("mail") + esc(t("faq.contact.button")) + "</a>" +
          "</div></div>" +
        "</div>" +
      "</section>";
  }

  function initFaq() {
    var acc = document.getElementById("faq-accordion");
    if (!acc) return;
    acc.addEventListener("click", function (e) {
      var trigger = e.target.closest(".accordion-trigger");
      if (!trigger) return;
      var item = trigger.closest(".accordion-item");
      var isOpen = item.classList.contains("open");
      acc.querySelectorAll(".accordion-item.open").forEach(function (x) {
        x.classList.remove("open");
        var b = x.querySelector(".accordion-trigger");
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  }

  /* ---------- Legal pages ---------- */

  function renderLegal(type, count) {
    var sections = "";
    for (var i = 1; i <= count; i++) {
      sections += "<h2>" + esc(t(type + ".s" + i + ".title")) + "</h2>" +
        "<p>" + esc(t(type + ".s" + i + ".text")) + "</p>";
    }
    return pageHero(t(type + ".title"), "", t("footer.company"),
      '<span class="legal-meta">' + icon("clock") + esc(t(type + ".updated")) + "</span>") +
      '<section class="section">' +
        '<div class="container">' +
          '<div class="prose">' +
            "<p>" + esc(t(type + ".intro")) + "</p>" +
            sections +
            '<div style="margin-top:26px;display:flex;gap:10px;flex-wrap:wrap">' +
              '<a class="btn btn-outline btn-sm" href="#/contact">' + esc(t("common.contactUs")) + "</a>" +
              '<a class="btn btn-outline btn-sm" href="#/home">' + esc(t("common.backHome")) + "</a>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>";
  }

  window.Pages.home = { render: renderHome, init: initHome, meta: "meta.home.title", desc: "meta.home.desc", nav: "home" };
  window.Pages.about = { render: renderAbout, init: function () {}, meta: "meta.about.title", nav: "about" };
  window.Pages.contact = { render: renderContact, init: initContact, meta: "meta.contact.title", nav: "contact" };
  window.Pages.faq = { render: renderFaq, init: initFaq, meta: "meta.faq.title", nav: "faq" };
  window.Pages.privacy = { render: function () { return renderLegal("privacy", 8); }, init: function () {}, meta: "meta.privacy.title" };
  window.Pages.terms = { render: function () { return renderLegal("terms", 9); }, init: function () {}, meta: "meta.terms.title" };
})();
