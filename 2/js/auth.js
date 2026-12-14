/* AURUM Motors — demo authentication & account security
   NOTE: This is a frontend-only demo. Real authentication must be
   implemented server-side with hashed passwords and secure sessions. */

(function () {
  "use strict";

  window.Pages = window.Pages || {};

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function currentUser() {
    var id = Store.getSession();
    if (!id) return null;
    var user = Store.findUserById(id);
    if (!user) { Store.setSession(null); return null; }
    return user;
  }

  function publicUser(user) {
    if (!user) return null;
    return {
      id: user.id, name: user.name, email: user.email, phone: user.phone,
      city: user.city, bio: user.bio, avatar: user.avatar, createdAt: user.createdAt
    };
  }

  function login(email, password, remember) {
    var user = Store.findUserByEmail(email);
    if (!user || user.password !== password) return { ok: false, error: "invalid" };
    Store.setSession(user.id, remember);
    Vehicles.mergeGuestFavorites(user.id);
    UI.refreshHeader();
    return { ok: true, user: user };
  }

  function register(data) {
    var email = String(data.email || "").trim().toLowerCase();
    if (Store.findUserByEmail(email)) return { ok: false, error: "exists" };
    var user = {
      id: "u-" + Date.now(),
      name: String(data.name || "").trim(),
      email: email,
      phone: String(data.phone || "").trim(),
      password: data.password,
      city: data.city || "dubai",
      bio: "",
      avatar: "",
      createdAt: Date.now()
    };
    Store.addUser(user);
    Store.setSession(user.id, true);
    Vehicles.mergeGuestFavorites(user.id);
    UI.refreshHeader();
    return { ok: true, user: user };
  }

  function logout() {
    Store.setSession(null);
    UI.refreshHeader();
    return true;
  }

  function updateProfile(patch) {
    var user = currentUser();
    if (!user) return null;
    var next = Object.assign({}, user, patch, { id: user.id, password: user.password, createdAt: user.createdAt });
    Store.updateUser(next);
    UI.refreshHeader();
    return next;
  }

  function changePassword(current, next) {
    var user = currentUser();
    if (!user) return { ok: false, error: "currentRequired" };
    if (!current) return { ok: false, error: "currentRequired" };
    if (user.password !== current) return { ok: false, error: "currentWrong" };
    if (!next || next.length < 6) return { ok: false, error: "passwordShort" };
    if (next === current) return { ok: false, error: "passwordSame" };
    var updated = Object.assign({}, user, { password: next });
    Store.updateUser(updated);
    return { ok: true };
  }

  function requireAuth() {
    if (currentUser()) return true;
    if (window.Router) Router.go("/login");
    return false;
  }

  function validEmail(v) { return EMAIL_RE.test(String(v || "").trim()); }

  function validPhone(v) {
    var cleaned = String(v || "").replace(/[\s\-()]/g, "");
    return /^(\+?971|0)?5\d{8}$/.test(cleaned) || /^\+?\d{8,15}$/.test(cleaned);
  }

  /* ---------- Form helpers ---------- */

  function clearErrors(form) {
    form.querySelectorAll(".field.invalid").forEach(function (f) { f.classList.remove("invalid"); });
    form.querySelectorAll(".field-error").forEach(function (e) { e.textContent = ""; });
    var banner = form.querySelector(".error-banner");
    if (banner) banner.classList.add("hidden");
  }

  function setError(form, name, message) {
    var field = form.querySelector('[data-field="' + name + '"]');
    if (!field) return;
    field.classList.add("invalid");
    var err = field.querySelector(".field-error");
    if (err) err.textContent = message;
  }

  function showBanner(form, message) {
    var banner = form.querySelector(".error-banner");
    if (!banner) return;
    banner.classList.remove("hidden");
    var span = banner.querySelector("span");
    if (span) span.textContent = message;
  }

  /* ---------- Shared auth layout ---------- */

  function authShell(inner) {
    return '' +
      '<section class="auth-wrap">' +
        '<aside class="auth-side">' +
          '<div class="auth-side-bg" style="background-image:url(\'' + CAR_DATA.authImage + '\')"></div>' +
          '<div class="auth-side-content">' +
            '<span class="eyebrow">' + esc(I18N.t("brand.taglineShort")) + '</span>' +
            "<h2>" + esc(I18N.t("auth.side.title")) + "</h2>" +
            "<p>" + esc(I18N.t("auth.side.text")) + "</p>" +
            '<div class="auth-side-badges">' +
              '<span class="auth-side-badge">' + icon("shield") + esc(I18N.t("auth.side.badge1")) + "</span>" +
              '<span class="auth-side-badge">' + icon("checkCircle") + esc(I18N.t("auth.side.badge2")) + "</span>" +
              '<span class="auth-side-badge">' + icon("wallet") + esc(I18N.t("auth.side.badge3")) + "</span>" +
            "</div>" +
          "</div>" +
        "</aside>" +
        '<div class="auth-main"><div class="auth-card">' + inner + "</div></div>" +
      "</section>";
  }

  function esc(s) { return UI.esc(s); }
  function icon(n) { return UI.icon(n); }
  function t(k, v) { return I18N.t(k, v); }

  /* ---------- Login page ---------- */

  function renderLogin() {
    return authShell(
      "<h1>" + esc(t("auth.login.title")) + "</h1>" +
      '<p class="auth-sub">' + esc(t("auth.login.subtitle")) + "</p>" +
      '<form id="login-form" novalidate>' +
        '<div class="error-banner hidden"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><span></span></div>' +
        '<div class="field" data-field="email">' +
          '<label for="login-email">' + esc(t("auth.login.email")) + "</label>" +
          '<input id="login-email" name="email" type="email" autocomplete="email" placeholder="name@example.com" dir="ltr">' +
          '<p class="field-error"></p>' +
        "</div>" +
        '<div class="field" data-field="password">' +
          '<label for="login-password">' + esc(t("auth.login.password")) + "</label>" +
          '<input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="••••••••" dir="ltr">' +
          '<p class="field-error"></p>' +
        "</div>" +
        '<div class="auth-row">' +
          '<label class="check"><input type="checkbox" id="login-remember" checked><span>' + esc(t("auth.login.remember")) + "</span></label>" +
          '<a href="#/forgot">' + esc(t("auth.login.forgot")) + "</a>" +
        "</div>" +
        '<button type="submit" class="btn btn-primary btn-lg btn-block" id="login-submit">' + esc(t("auth.login.submit")) + "</button>" +
      "</form>" +
      '<div class="auth-demo">' +
        "<strong>" + esc(t("auth.demo.title")) + "</strong><br>" +
        esc(t("auth.demo.text")) + " <code>demo@aurum.ae</code> / <code>demo1234</code><br>" +
        '<button type="button" id="demo-fill">' + esc(t("auth.demo.fill")) + "</button>" +
      "</div>" +
      '<p class="auth-foot">' + esc(t("auth.login.noAccount")) + ' <a href="#/register">' + esc(t("auth.login.register")) + "</a></p>" +
      '<p class="auth-foot" style="margin-top:8px;font-size:.74rem">' + esc(t("auth.demoNote")) + "</p>"
    );
  }

  function initLogin() {
    if (currentUser()) { Router.go("/dashboard"); return; }
    var form = document.getElementById("login-form");
    if (!form) return;
    var demoBtn = document.getElementById("demo-fill");
    if (demoBtn) {
      demoBtn.addEventListener("click", function () {
        form.querySelector("#login-email").value = "demo@aurum.ae";
        form.querySelector("#login-password").value = "demo1234";
        form.querySelector("#login-email").focus();
      });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(form);
      var email = form.querySelector("#login-email").value.trim();
      var password = form.querySelector("#login-password").value;
      var remember = form.querySelector("#login-remember").checked;
      var bad = false;
      if (!email) { setError(form, "email", t("auth.errors.emailRequired")); bad = true; }
      else if (!validEmail(email)) { setError(form, "email", t("auth.errors.emailInvalid")); bad = true; }
      if (!password) { setError(form, "password", t("auth.errors.passwordRequired")); bad = true; }
      if (bad) return;

      var btn = form.querySelector("#login-submit");
      UI.setButtonLoading(btn, true, t("common.loading"));
      setTimeout(function () {
        var res = Auth.login(email, password, remember);
        UI.setButtonLoading(btn, false);
        if (!res.ok) {
          showBanner(form, t("auth.errors.invalidCredentials"));
          return;
        }
        UI.toast(t("auth.errors.loginSuccess", { name: String(res.user.name).split(" ")[0] }), "success");
        Router.go("/dashboard");
      }, 260);
    });
  }

  /* ---------- Register page ---------- */

  function renderRegister() {
    return authShell(
      "<h1>" + esc(t("auth.register.title")) + "</h1>" +
      '<p class="auth-sub">' + esc(t("auth.register.subtitle")) + "</p>" +
      '<form id="register-form" novalidate>' +
        '<div class="error-banner hidden"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><span></span></div>' +
        '<div class="field" data-field="name">' +
          '<label for="reg-name">' + esc(t("auth.register.name")) + ' <span class="req">*</span></label>' +
          '<input id="reg-name" name="name" type="text" autocomplete="name" placeholder="Alex Morgan">' +
          '<p class="field-error"></p>' +
        "</div>" +
        '<div class="field" data-field="email">' +
          '<label for="reg-email">' + esc(t("auth.register.email")) + ' <span class="req">*</span></label>' +
          '<input id="reg-email" name="email" type="email" autocomplete="email" placeholder="name@example.com" dir="ltr">' +
          '<p class="field-error"></p>' +
        "</div>" +
        '<div class="field" data-field="phone">' +
          '<label for="reg-phone">' + esc(t("auth.register.phone")) + ' <span class="req">*</span></label>' +
          '<input id="reg-phone" name="phone" type="tel" autocomplete="tel" placeholder="+971 50 123 4567" dir="ltr">' +
          '<p class="field-error"></p>' +
        "</div>" +
        '<div class="field-row">' +
          '<div class="field" data-field="password">' +
            '<label for="reg-password">' + esc(t("auth.register.password")) + ' <span class="req">*</span></label>' +
            '<input id="reg-password" name="password" type="password" autocomplete="new-password" placeholder="••••••••" dir="ltr">' +
            '<p class="field-hint">' + esc(t("auth.register.passwordHint")) + "</p>" +
            '<p class="field-error"></p>' +
          "</div>" +
          '<div class="field" data-field="confirm">' +
            '<label for="reg-confirm">' + esc(t("auth.register.confirm")) + ' <span class="req">*</span></label>' +
            '<input id="reg-confirm" name="confirm" type="password" autocomplete="new-password" placeholder="••••••••" dir="ltr">' +
            '<p class="field-error" style="margin-top:1.4em"></p>' +
          "</div>" +
        "</div>" +
        '<div class="field" data-field="terms" style="margin-bottom:18px">' +
          '<label class="check"><input type="checkbox" id="reg-terms"><span>' +
            esc(t("auth.register.terms")) +
          "</span></label>" +
          '<p class="field-error"></p>' +
        "</div>" +
        '<button type="submit" class="btn btn-primary btn-lg btn-block" id="register-submit">' + esc(t("auth.register.submit")) + "</button>" +
      "</form>" +
      '<p class="auth-foot">' + esc(t("auth.register.haveAccount")) + ' <a href="#/login">' + esc(t("auth.register.login")) + "</a></p>" +
      '<p class="auth-foot" style="margin-top:8px;font-size:.74rem">' + esc(t("auth.demoNote")) + "</p>"
    );
  }

  function initRegister() {
    if (currentUser()) { Router.go("/dashboard"); return; }
    var form = document.getElementById("register-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(form);
      var name = form.querySelector("#reg-name").value.trim();
      var email = form.querySelector("#reg-email").value.trim();
      var phone = form.querySelector("#reg-phone").value.trim();
      var password = form.querySelector("#reg-password").value;
      var confirm = form.querySelector("#reg-confirm").value;
      var terms = form.querySelector("#reg-terms").checked;
      var bad = false;

      if (!name) { setError(form, "name", t("auth.errors.nameRequired")); bad = true; }
      if (!email) { setError(form, "email", t("auth.errors.emailRequired")); bad = true; }
      else if (!validEmail(email)) { setError(form, "email", t("auth.errors.emailInvalid")); bad = true; }
      if (!phone) { setError(form, "phone", t("auth.errors.phoneRequired")); bad = true; }
      else if (!validPhone(phone)) { setError(form, "phone", t("auth.errors.phoneInvalid")); bad = true; }
      if (!password) { setError(form, "password", t("auth.errors.passwordRequired")); bad = true; }
      else if (password.length < 6) { setError(form, "password", t("auth.errors.passwordShort")); bad = true; }
      if (!confirm) { setError(form, "confirm", t("auth.errors.confirmRequired")); bad = true; }
      else if (confirm !== password) { setError(form, "confirm", t("auth.errors.passwordMismatch")); bad = true; }
      if (!terms) { setError(form, "terms", t("auth.errors.termsRequired")); bad = true; }
      if (bad) return;

      var btn = form.querySelector("#register-submit");
      UI.setButtonLoading(btn, true, t("common.loading"));
      setTimeout(function () {
        var res = Auth.register({ name: name, email: email, phone: phone, password: password });
        UI.setButtonLoading(btn, false);
        if (!res.ok) {
          setError(form, "email", t("auth.errors.emailExists"));
          showBanner(form, t("auth.errors.emailExists"));
          return;
        }
        UI.toast(t("auth.errors.registerSuccess", { name: name.split(" ")[0] }), "success");
        Router.go("/dashboard");
      }, 300);
    });
  }

  /* ---------- Forgot password page ---------- */

  function renderForgot() {
    return authShell(
      '<a class="auth-back" href="#/login">' + icon("arrowLeft") + esc(t("auth.forgot.back")) + "</a>" +
      "<h1>" + esc(t("auth.forgot.title")) + "</h1>" +
      '<p class="auth-sub">' + esc(t("auth.forgot.subtitle")) + "</p>" +
      '<form id="forgot-form" novalidate>' +
        '<div class="field" data-field="email">' +
          '<label for="forgot-email">' + esc(t("auth.forgot.email")) + "</label>" +
          '<input id="forgot-email" name="email" type="email" autocomplete="email" placeholder="name@example.com" dir="ltr">' +
          '<p class="field-error"></p>' +
        "</div>" +
        '<button type="submit" class="btn btn-primary btn-lg btn-block" id="forgot-submit">' + esc(t("auth.forgot.submit")) + "</button>" +
      "</form>" +
      '<p class="auth-foot"><a href="#/login">' + esc(t("auth.forgot.back")) + "</a></p>"
    );
  }

  function initForgot() {
    var form = document.getElementById("forgot-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(form);
      var email = form.querySelector("#forgot-email").value.trim();
      if (!email) { setError(form, "email", t("auth.errors.emailRequired")); return; }
      if (!validEmail(email)) { setError(form, "email", t("auth.errors.emailInvalid")); return; }
      var card = form.closest(".auth-card");
      card.innerHTML =
        '<span class="auth-success-icon">' + icon("mail") + "</span>" +
        "<h1>" + esc(t("auth.forgot.successTitle")) + "</h1>" +
        '<p class="auth-sub">' + esc(t("auth.forgot.successText", { email: email })) + "</p>" +
        '<a href="#/login" class="btn btn-primary btn-lg btn-block">' + esc(t("auth.forgot.return")) + "</a>";
    });
  }

  window.Auth = {
    currentUser: currentUser,
    publicUser: publicUser,
    login: login,
    register: register,
    logout: logout,
    updateProfile: updateProfile,
    changePassword: changePassword,
    requireAuth: requireAuth,
    validEmail: validEmail,
    validPhone: validPhone
  };

  Pages.login = { render: renderLogin, init: initLogin, meta: "meta.login.title" };
  Pages.register = { render: renderRegister, init: initRegister, meta: "meta.register.title" };
  Pages.forgot = { render: renderForgot, init: initForgot, meta: "meta.forgot.title" };
})();
