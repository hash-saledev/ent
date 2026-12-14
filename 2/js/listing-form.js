/* AURUM Motors — add / edit vehicle listing */

(function () {
  "use strict";

  window.Pages = window.Pages || {};

  var MAX_PHOTOS = 6;
  var photos = [];
  var processing = false;

  function esc(s) { return UI.esc(s); }
  function t(k, v) { return I18N.t(k, v); }
  function icon(n) { return UI.icon(n); }

  function option(value, label, current) {
    return '<option value="' + esc(value) + '"' + (String(current === undefined || current === null ? "" : current) === String(value) ? " selected" : "") + ">" + esc(label) + "</option>";
  }

  function yearOptions(current) {
    var out = '<option value="">' + esc(t("form.select")) + "</option>";
    for (var y = 2026; y >= 1995; y--) out += option(y, y, current);
    return out;
  }

  function formPage(v, isEdit) {
    var user = Auth.currentUser();
    var title = isEdit ? t("form.edit.title") : t("form.add.title");
    var subtitle = isEdit ? t("form.edit.subtitle") : t("form.add.subtitle");
    var value = function (key, fallback) {
      if (!v) return fallback || "";
      return v[key] === undefined || v[key] === null ? (fallback || "") : v[key];
    };

    return '' +
      '<section class="page-hero">' +
        '<div class="container">' +
          '<nav class="breadcrumb" aria-label="Breadcrumb">' +
            '<a href="#/home">' + esc(t("vehicle.home")) + "</a>" + icon("chevronRight") +
            '<a href="#/dashboard">' + esc(t("nav.dashboard")) + "</a>" + icon("chevronRight") +
            "<span>" + esc(title) + "</span>" +
          "</nav>" +
          "<h1>" + esc(title) + "</h1>" +
          "<p>" + esc(subtitle) + "</p>" +
        "</div>" +
      "</section>" +
      '<section class="section" style="padding-top:clamp(28px,4vw,44px)">' +
        '<div class="container" style="max-width:920px">' +
          '<form id="listing-form" class="form-card" novalidate>' +
            '<div class="error-banner hidden"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><span></span></div>' +

            '<div class="form-section">' +
              '<div class="form-section-head"><h3>' + esc(t("form.section.vehicle")) + "</h3><p>" + esc(t("form.section.vehicleText")) + "</p></div>" +
              '<div class="form-grid">' +
                '<div class="field" data-field="brand"><label for="f-brand">' + esc(t("form.brand")) + ' <span class="req">*</span></label>' +
                  '<select id="f-brand" name="brand"><option value="">' + esc(t("form.brandPh")) + "</option>" +
                    CAR_DATA.brands.map(function (b) { return option(b.name, b.name, value("brand")); }).join("") +
                  "</select><p class=\"field-error\"></p></div>" +
                '<div class="field" data-field="model"><label for="f-model">' + esc(t("form.model")) + ' <span class="req">*</span></label>' +
                  '<input id="f-model" name="model" type="text" placeholder="' + esc(t("form.modelPh")) + '" value="' + esc(value("model")) + '"><p class="field-error"></p></div>' +
                '<div class="field" data-field="year"><label for="f-year">' + esc(t("form.year")) + ' <span class="req">*</span></label>' +
                  '<select id="f-year" name="year">' + yearOptions(value("year")) + '</select><p class="field-error"></p></div>' +
                '<div class="field" data-field="body"><label for="f-body">' + esc(t("form.body")) + ' <span class="req">*</span></label>' +
                  '<select id="f-body" name="body"><option value="">' + esc(t("form.select")) + "</option>" +
                    CAR_DATA.bodies.map(function (b) { return option(b, t("body." + b), value("body")); }).join("") +
                  "</select><p class=\"field-error\"></p></div>" +
                '<div class="field" data-field="fuel"><label for="f-fuel">' + esc(t("form.fuel")) + ' <span class="req">*</span></label>' +
                  '<select id="f-fuel" name="fuel"><option value="">' + esc(t("form.select")) + "</option>" +
                    CAR_DATA.fuels.map(function (f) { return option(f, t("fuel." + f), value("fuel")); }).join("") +
                  "</select><p class=\"field-error\"></p></div>" +
                '<div class="field" data-field="transmission"><label for="f-transmission">' + esc(t("form.transmission")) + ' <span class="req">*</span></label>' +
                  '<select id="f-transmission" name="transmission"><option value="">' + esc(t("form.select")) + "</option>" +
                    CAR_DATA.transmissions.map(function (x) { return option(x, t("transmission." + x), value("transmission")); }).join("") +
                  "</select><p class=\"field-error\"></p></div>" +
                '<div class="field" data-field="engine"><label for="f-engine">' + esc(t("form.engine")) + '</label>' +
                  '<input id="f-engine" name="engine" type="text" placeholder="' + esc(t("form.enginePh")) + '" value="' + esc(value("engine")) + '"><p class="field-error"></p></div>' +
                '<div class="field" data-field="color"><label for="f-color">' + esc(t("form.color")) + '</label>' +
                  '<input id="f-color" name="color" type="text" placeholder="' + esc(t("form.colorPh")) + '" value="' + esc(value("color")) + '"><p class="field-error"></p></div>' +
              "</div>" +
            "</div>" +

            '<div class="form-section">' +
              '<div class="form-section-head"><h3>' + esc(t("form.section.pricing")) + "</h3><p>" + esc(t("form.section.pricingText")) + "</p></div>" +
              '<div class="form-grid">' +
                '<div class="field" data-field="price"><label for="f-price">' + esc(t("form.price")) + ' <span class="req">*</span></label>' +
                  '<input id="f-price" name="price" type="number" min="0" step="1000" placeholder="' + esc(t("form.pricePh")) + '" value="' + esc(value("price")) + '" inputmode="numeric">' +
                  '<p class="field-hint">' + esc(t("form.priceHint")) + '</p><p class="field-error"></p></div>' +
                '<div class="field" data-field="mileage"><label for="f-mileage">' + esc(t("form.mileage")) + ' <span class="req">*</span></label>' +
                  '<input id="f-mileage" name="mileage" type="number" min="0" step="100" placeholder="' + esc(t("form.mileagePh")) + '" value="' + esc(value("mileage")) + '" inputmode="numeric">' +
                  '<p class="field-error"></p></div>' +
                '<div class="field" data-field="condition"><label for="f-condition">' + esc(t("form.condition")) + ' <span class="req">*</span></label>' +
                  '<select id="f-condition" name="condition"><option value="">' + esc(t("form.select")) + "</option>" +
                    CAR_DATA.conditions.map(function (c) { return option(c, t("condition." + c), value("condition")); }).join("") +
                  "</select><p class=\"field-error\"></p></div>" +
                '<div class="field" data-field="location"><label for="f-location">' + esc(t("form.country")) + ' <span class="req">*</span></label>' +
                  '<select id="f-location" name="location"><option value="">' + esc(t("form.select")) + "</option>" +
                    CAR_DATA.locations.map(function (l) { return option(l, t("loc." + l), value("location")); }).join("") +
                  "</select><p class=\"field-error\"></p></div>" +
                '<div class="field span-2" data-field="description"><label for="f-description">' + esc(t("form.description")) + ' <span class="req">*</span></label>' +
                  '<textarea id="f-description" name="description" rows="5" placeholder="' + esc(t("form.descriptionPh")) + '">' + esc(v && v.customDescription ? v.customDescription : "") + '</textarea><p class="field-error"></p></div>' +
              "</div>" +
            "</div>" +

            '<div class="form-section">' +
              '<div class="form-section-head"><h3>' + esc(t("form.section.photos")) + "</h3><p>" + esc(t("form.section.photosText")) + "</p></div>" +
              '<label class="upload-zone" for="f-photos" id="upload-zone">' +
                icon("camera") +
                "<strong>" + esc(t("form.photos.choose")) + "</strong>" +
                "<span>" + esc(t("form.photos.hint")) + "</span>" +
              "</label>" +
              '<input type="file" id="f-photos" accept="image/jpeg,image/png,image/webp" multiple>' +
              '<div class="upload-grid" id="upload-grid"></div>' +
              '<p class="field-hint" id="upload-hint" style="margin-top:10px">' + esc(t("form.photos.empty")) + "</p>" +
            "</div>" +

            '<div class="form-section">' +
              '<div class="form-section-head"><h3>' + esc(t("form.section.location")) + "</h3><p>" + esc(t("form.section.locationText")) + "</p></div>" +
              '<div class="form-note">' + icon("info") + "<span>" + esc(t("form.requiredNote")) + " " +
                esc(t("vehicle.contactModal.phone")) + ": " + esc(user ? user.phone : "—") + "</span></div>" +
            "</div>" +

            '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:26px">' +
              '<button type="submit" class="btn btn-primary btn-lg" id="listing-submit">' + esc(isEdit ? t("form.submit.save") : t("form.submit.publish")) + "</button>" +
              '<a class="btn btn-outline btn-lg" href="#/my-listings">' + esc(t("common.cancel")) + "</a>" +
            "</div>" +
          "</form>" +
        "</div>" +
      "</section>";
  }

  function addPage() {
    if (!Auth.requireAuth()) return "";
    photos = [];
    return formPage(null, false);
  }

  function editPage(params, routeId) {
    if (!Auth.requireAuth()) return "";
    var id = routeId || params.id;
    var v = Vehicles.getMineById(id);
    if (!v) {
      return '<section class="section"><div class="container">' + UI.emptyState({
        icon: "alert",
        title: t("form.errors.owner"),
        text: t("form.errors.notFound"),
        button: '<a class="btn btn-primary" href="#/my-listings">' + esc(t("listings.title")) + "</a>"
      }) + "</div></section>";
    }
    photos = (v.images || []).slice(0, MAX_PHOTOS);
    return formPage(v, true);
  }

  function renderPhotos() {
    var grid = document.getElementById("upload-grid");
    var hint = document.getElementById("upload-hint");
    if (!grid) return;
    grid.innerHTML = photos.map(function (src, i) {
      return '<div class="upload-item">' +
        '<img src="' + esc(src) + '" alt="">' +
        (i === 0 ? '<span class="cover-tag">' + esc(t("form.photos.cover")) + "</span>" : "") +
        '<button type="button" class="remove" data-remove-photo="' + i + '" aria-label="' + esc(t("form.photos.remove")) + '">' + icon("close") + "</button>" +
      "</div>";
    }).join("");
    if (hint) hint.textContent = photos.length ? t("form.photos.hint") : t("form.photos.empty");
  }

  function readFile(file) {
    return new Promise(function (resolve) {
      if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) { resolve(null); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var maxW = 1200;
          var scale = Math.min(1, maxW / img.width);
          var canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          try { resolve(canvas.toDataURL("image/jpeg", 0.78)); }
          catch (e) { resolve(null); }
        };
        img.onerror = function () { resolve(null); };
        img.src = reader.result;
      };
      reader.onerror = function () { resolve(null); };
      reader.readAsDataURL(file);
    });
  }

  function handleFiles(fileList) {
    if (processing) return;
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    var remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) { UI.toast(t("form.photos.tooMany"), "error"); return; }
    if (files.length > remaining) {
      UI.toast(t("form.photos.tooMany"), "error");
      files = files.slice(0, remaining);
    }
    processing = true;
    var hint = document.getElementById("upload-hint");
    if (hint) hint.textContent = t("form.photos.processing");
    Promise.all(files.map(readFile)).then(function (results) {
      var invalid = 0;
      results.forEach(function (src) {
        if (src && photos.length < MAX_PHOTOS) photos.push(src);
        else if (!src) invalid++;
      });
      processing = false;
      if (invalid) UI.toast(t("form.photos.invalid"), "error");
      renderPhotos();
    });
  }

  function setFieldError(form, name, message) {
    var field = form.querySelector('[data-field="' + name + '"]');
    if (!field) return;
    field.classList.add("invalid");
    var err = field.querySelector(".field-error");
    if (err) err.textContent = message;
  }

  function initForm(isEdit, routeId) {
    if (!Auth.requireAuth()) return;
    var form = document.getElementById("listing-form");
    if (!form) return;
    var existing = isEdit ? Vehicles.getMineById(routeId) : null;
    renderPhotos();

    var input = document.getElementById("f-photos");
    if (input) {
      input.addEventListener("change", function () {
        handleFiles(input.files);
        input.value = "";
      });
    }
    var grid = document.getElementById("upload-grid");
    if (grid) {
      grid.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-remove-photo]");
        if (!btn) return;
        var idx = Number(btn.getAttribute("data-remove-photo"));
        photos.splice(idx, 1);
        renderPhotos();
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.querySelectorAll(".field.invalid").forEach(function (f) { f.classList.remove("invalid"); });
      form.querySelectorAll(".field-error").forEach(function (x) { x.textContent = ""; });
      var banner = form.querySelector(".error-banner");
      if (banner) banner.classList.add("hidden");

      var data = {
        brand: form.elements.brand.value,
        model: form.elements.model.value.trim(),
        year: Number(form.elements.year.value),
        body: form.elements.body.value,
        fuel: form.elements.fuel.value,
        transmission: form.elements.transmission.value,
        engine: form.elements.engine.value.trim() || "—",
        color: form.elements.color.value.trim() || "—",
        price: Number(form.elements.price.value),
        mileage: Number(form.elements.mileage.value),
        condition: form.elements.condition.value,
        location: form.elements.location.value,
        customDescription: form.elements.description.value.trim()
      };

      var bad = false;
      if (!data.brand) { setFieldError(form, "brand", t("common.required")); bad = true; }
      if (!data.model) { setFieldError(form, "model", t("form.errors.model")); bad = true; }
      if (!data.year || data.year < 1990 || data.year > 2027) { setFieldError(form, "year", t("form.errors.year")); bad = true; }
      if (!data.body) { setFieldError(form, "body", t("common.required")); bad = true; }
      if (!data.fuel) { setFieldError(form, "fuel", t("common.required")); bad = true; }
      if (!data.transmission) { setFieldError(form, "transmission", t("common.required")); bad = true; }
      if (!data.price || data.price <= 0) { setFieldError(form, "price", t("form.errors.price")); bad = true; }
      if (isNaN(data.mileage) || data.mileage < 0 || form.elements.mileage.value === "") { setFieldError(form, "mileage", t("form.errors.mileage")); bad = true; }
      if (!data.condition) { setFieldError(form, "condition", t("common.required")); bad = true; }
      if (!data.location) { setFieldError(form, "location", t("common.required")); bad = true; }
      if (!data.customDescription || data.customDescription.length < 20) {
        setFieldError(form, "description", data.customDescription ? t("form.errors.descriptionShort") : t("form.errors.description"));
        bad = true;
      }
      if (bad) {
        if (banner) { banner.classList.remove("hidden"); var span = banner.querySelector("span"); if (span) span.textContent = t("common.errorGeneric"); }
        var firstInvalid = form.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      data.images = photos.length ? photos.slice() : [CAR_DATA.photo("1503376780353-7e6692767b70")];
      data.features = existing && existing.features && existing.features.length
        ? existing.features
        : ["accidentFree", "serviceHistory", "gcc", "leather", "cruise", "parking", "led", "alloy"];

      var btn = document.getElementById("listing-submit");
      UI.setButtonLoading(btn, true, t("common.saving"));

      setTimeout(function () {
        var saved;
        if (isEdit) {
          saved = Vehicles.update(routeId, data);
          if (!saved) {
            UI.setButtonLoading(btn, false);
            UI.toast(t("form.errors.owner"), "error");
            return;
          }
          UI.toast(t("form.success.updated"), "success");
          Router.go("/vehicle/" + saved.id);
        } else {
          saved = Vehicles.create(data);
          UI.setButtonLoading(btn, false);
          if (!saved) { UI.toast(t("auth.errors.notLoggedIn"), "error"); Router.go("/login"); return; }
          UI.toast(t("form.success.created"), "success");
          Router.go("/my-listings");
        }
      }, 360);
    });
  }

  Pages.addVehicle = {
    render: addPage,
    init: function () { initForm(false); },
    meta: "meta.sell.title",
    auth: true
  };

  Pages.editVehicle = {
    render: editPage,
    init: function (params, routeId) { initForm(true, routeId); },
    meta: "meta.edit.title",
    auth: true
  };
})();
