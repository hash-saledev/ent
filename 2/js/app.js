(function () {
  "use strict";

  function setMenu(open) {
    var menu = document.getElementById("mobile-menu");
    var btn = document.getElementById("hamburger");
    if (!menu) return;
    menu.hidden = !open;
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("menu-open", open);
  }

  function refreshFavButtons(id, active) {
    document.querySelectorAll('[data-fav="' + id + '"]').forEach(function (btn) {
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    document.querySelectorAll("[data-fav-label]").forEach(function (el) {
      el.textContent = I18N.t(active ? "vehicle.saved" : "vehicle.save");
    });
  }

  function bindHeader() {
    document.addEventListener("click", function (e) {
      var hamburger = e.target.closest("#hamburger");
      if (hamburger) {
        var menu = document.getElementById("mobile-menu");
        setMenu(menu ? menu.hidden : true);
        return;
      }

      var langBtn = e.target.closest("#lang-btn");
      if (langBtn) {
        var langSwitch = document.getElementById("lang-switch");
        UI.closeAllMenus("lang-switch");
        if (langSwitch) {
          var open = langSwitch.classList.toggle("open");
          langBtn.setAttribute("aria-expanded", open ? "true" : "false");
        }
        return;
      }

      var langOpt = e.target.closest("#lang-menu [data-lang]");
      if (langOpt) {
        e.preventDefault();
        I18N.setLang(langOpt.getAttribute("data-lang"));
        UI.closeAllMenus();
        setMenu(false);
        return;
      }

      var userBtn = e.target.closest("#user-btn");
      if (userBtn) {
        var userMenu = document.getElementById("user-menu");
        UI.closeAllMenus("user-menu");
        if (userMenu) {
          var opened = userMenu.classList.toggle("open");
          userBtn.setAttribute("aria-expanded", opened ? "true" : "false");
        }
        return;
      }

      var logout = e.target.closest('[data-action="logout"]');
      if (logout) {
        e.preventDefault();
        Auth.logout();
        UI.refreshHeader();
        UI.toast(I18N.t("auth.errors.logoutSuccess"), "success");
        UI.closeAllMenus();
        setMenu(false);
        Router.go("/home");
        return;
      }

      var fav = e.target.closest("[data-fav]");
      if (fav) {
        e.preventDefault();
        var id = fav.getAttribute("data-fav");
        if (!id) return;
        var res = Vehicles.toggleFavorite(id);
        refreshFavButtons(id, res.saved);
        UI.toast(I18N.t(res.saved ? "fav.added" : "fav.removed"), "success");
        if (Router.current().path === "/favorites" || Router.current().page === "dashboard") {
          Router.refresh();
        }
        return;
      }

      if (!e.target.closest("#lang-switch") && !e.target.closest("#user-menu")) {
        UI.closeAllMenus();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        UI.closeAllMenus();
        setMenu(false);
      }
    });

    var mobileMenu = document.getElementById("mobile-menu");
    if (mobileMenu) {
      mobileMenu.addEventListener("click", function (e) {
        if (e.target.closest("a")) setMenu(false);
      });
    }

    window.addEventListener("resize", UI.debounce(function () {
      if (window.innerWidth > 1024) setMenu(false);
    }, 200));
  }

  function bindNewsletter() {
    var form = document.getElementById("newsletter-form");
    if (!form) return;
    var input = document.getElementById("newsletter-email");
    var msg = document.getElementById("newsletter-msg");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!input) return;
      var email = input.value.trim();
      if (msg) { msg.className = "footer-newsletter-msg"; msg.textContent = ""; }
      if (!email || !Auth.validEmail(email)) {
        if (msg) {
          msg.classList.add("err");
          msg.textContent = I18N.t("footer.newsletter.invalid");
        }
        if (input) input.focus();
        return;
      }
      Store.addNewsletter(email.toLowerCase());
      form.reset();
      if (msg) {
        msg.classList.add("ok");
        msg.textContent = I18N.t("footer.newsletter.success");
      }
      UI.toast(I18N.t("footer.newsletter.success"), "success");
    });
  }

  function bindEvents() {
    document.addEventListener("aurum:route", function () {
      setMenu(false);
      UI.closeAllMenus();
    });

    document.addEventListener("aurum:lang", function () {
      UI.refreshHeader();
      Router.refresh();
    });
  }

  function init() {
    Store.seed();
    I18N.init();
    UI.refreshHeader();
    bindHeader();
    bindNewsletter();
    bindEvents();
    Router.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
