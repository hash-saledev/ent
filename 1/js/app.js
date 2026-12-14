/* ==========================================================
   app.js — SPA router, views, cart, i18n, animations
   Vanilla JS only. Hash routing works from the file system.
   ========================================================== */

(function () {
    "use strict";

    /* ---------- Icons ---------- */
    const ICONS = {
        bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>',
        heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>'
    };

    const HERO_IMAGES = [IMG.interior2, IMG.interior1, IMG.interior5];

    const LS = {
        lang: "poliform_lang",
        cart: "poliform_cart",
        wish: "poliform_wish"
    };

    /* ---------- State ---------- */
    function loadJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (err) {
            return fallback;
        }
    }

    const state = {
        lang: localStorage.getItem(LS.lang) || "en",
        cart: loadJSON(LS.cart, []),
        wish: loadJSON(LS.wish, []),
        catalog: { category: [], collection: [], material: [], designer: [], sort: "featured", visible: 6 },
        observer: null,
        toastTimer: null
    };

    const app = document.getElementById("app");
    const html = document.documentElement;
    let heroApi = null;

    /* ---------- Helpers ---------- */
    function t(key, vars) {
        const dict = I18N[state.lang] || I18N.en;
        let str = dict[key] !== undefined ? dict[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
        if (vars) {
            Object.keys(vars).forEach(function (k) {
                str = str.split("{" + k + "}").join(vars[k]);
            });
        }
        return str;
    }

    function money(n) {
        return "€ " + Number(n).toLocaleString("en-US");
    }

    function productById(id) {
        return PRODUCTS.find(function (p) { return p.id === id; });
    }

    function saveCart() {
        localStorage.setItem(LS.cart, JSON.stringify(state.cart));
        updateBadges();
    }

    function saveWish() {
        localStorage.setItem(LS.wish, JSON.stringify(state.wish));
        updateBadges();
    }

    /* ---------- Route ---------- */
    function parseRoute() {
        const raw = location.hash.replace(/^#\/?/, "") || "home";
        const split = raw.split("?");
        const parts = split[0].split("/").filter(Boolean);
        return {
            page: parts[0] || "home",
            id: parts[1] || "",
            params: new URLSearchParams(split[1] || "")
        };
    }

    /* ---------- Language ---------- */
    function applyTranslations() {
        document.querySelectorAll("[data-i18n]").forEach(function (el) {
            el.innerHTML = t(el.dataset.i18n);
        });
        document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
            el.placeholder = t(el.dataset.i18nPh);
        });
    }

    function markLangOptions() {
        document.querySelectorAll(".lang-option").forEach(function (btn) {
            btn.classList.toggle("is-active", btn.dataset.lang === state.lang);
        });
        document.getElementById("lang-code").textContent = state.lang.toUpperCase();
    }

    function setLang(lang) {
        if (!I18N[lang]) return;
        state.lang = lang;
        localStorage.setItem(LS.lang, lang);
        html.lang = lang;
        html.dir = lang === "ar" ? "rtl" : "ltr";
        markLangOptions();
        document.getElementById("lang-switch").classList.remove("open");
        onRoute(true);
    }

    /* ---------- Modals / toast ---------- */
    function openModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        if (!document.querySelector(".modal.is-open")) {
            document.body.style.overflow = "";
        }
    }

    function closeAllModals() {
        document.querySelectorAll(".modal.is-open").forEach(function (m) {
            m.classList.remove("is-open");
            m.setAttribute("aria-hidden", "true");
        });
        document.body.style.overflow = "";
    }

    function showToast(message) {
        const toast = document.getElementById("toast");
        toast.textContent = message;
        toast.classList.add("is-visible");
        clearTimeout(state.toastTimer);
        state.toastTimer = setTimeout(function () {
            toast.classList.remove("is-visible");
        }, 2400);
    }

    /* ---------- Badges ---------- */
    function updateBadges() {
        const cartCount = state.cart.reduce(function (sum, i) { return sum + i.qty; }, 0);
        const wishCount = state.wish.length;
        const cartBadge = document.getElementById("cart-badge");
        const wishBadge = document.getElementById("wishlist-badge");
        cartBadge.textContent = cartCount;
        cartBadge.hidden = cartCount === 0;
        wishBadge.textContent = wishCount;
        wishBadge.hidden = wishCount === 0;
    }

    /* ---------- Reveal animations ---------- */
    function initReveal(scope) {
        const root = scope || document;
        const items = root.querySelectorAll(".reveal:not(.is-visible)");
        if (!("IntersectionObserver" in window)) {
            items.forEach(function (el) { el.classList.add("is-visible"); });
            return;
        }
        if (!state.observer) {
            state.observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        state.observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
        }
        items.forEach(function (el) { state.observer.observe(el); });
    }

    /* ---------- Cards ---------- */
    function productCard(p, index) {
        const wished = state.wish.indexOf(p.id) !== -1;
        const delay = ((index || 0) % 6) * 70;
        return [
            '<article class="product-card reveal" style="--reveal-delay:' + delay + 'ms">',
            '  <a class="product-media" href="#/product/' + p.id + '" aria-label="' + p.name + '">',
            '    <img src="' + p.images[0] + '" alt="' + p.name + '" loading="lazy">',
            '    <span class="product-badge">' + p.collection + "</span>",
            "  </a>",
            '  <div class="product-actions">',
            '    <button class="icon-ghost" data-action="add-cart" data-id="' + p.id + '" aria-label="' + t("product.add") + '" title="' + t("product.add") + '">' + ICONS.bag + "</button>",
            '    <button class="icon-ghost ' + (wished ? "is-active" : "") + '" data-action="toggle-wish" data-id="' + p.id + '" aria-label="' + t("product.wishlist") + '" title="' + t("product.wishlist") + '">' + ICONS.heart + "</button>",
            "  </div>",
            '  <div class="product-body">',
            '    <a class="product-name" href="#/product/' + p.id + '">' + p.name + "</a>",
            '    <span class="product-designer">' + p.designer + "</span>",
            '    <span class="product-price">' + money(p.price) + "</span>",
            "  </div>",
            "</article>"
        ].join("");
    }

    function productGrid(list) {
        return list.map(function (p, i) { return productCard(p, i); }).join("");
    }

    /* ---------- Home ---------- */
    function viewHome() {
        const featured = PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 3);

        const slides = [1, 2, 3].map(function (n, i) {
            return [
                '<div class="hero-slide ' + (i === 0 ? "is-active" : "") + '" data-slide="' + i + '">',
                '  <div class="hero-bg" style="background-image:url(\'' + HERO_IMAGES[i] + '\')"></div>',
                '  <div class="hero-shade"></div>',
                '  <div class="hero-inner container">',
                '    <div class="hero-content">',
                '      <span class="kicker">' + t("hero." + n + ".kicker") + "</span>",
                '      <h1 class="hero-title">' + t("hero." + n + ".title") + "</h1>",
                '      <p class="hero-text">' + t("hero." + n + ".text") + "</p>",
                '      <div class="hero-actions">',
                '        <a href="#/catalog" class="btn btn-primary">' + t("hero.btn") + "</a>",
                '        <a href="#/about" class="btn btn-ghost-light">' + t("hero.btn2") + "</a>",
                "      </div>",
                "    </div>",
                "  </div>",
                "</div>"
            ].join("");
        }).join("");

        const categories = CATEGORIES.map(function (c) {
            return [
                '<a class="category-card reveal" href="#/catalog?cat=' + c.id + '">',
                '  <img src="' + c.image + '" alt="' + t("cat." + c.id) + '" loading="lazy">',
                '  <div class="category-overlay">',
                "    <h3>" + t("cat." + c.id) + "</h3>",
                "    <p>" + t("cat." + c.id + "Text") + "</p>",
                "    <span>" + t("home.explore") + " →</span>",
                "  </div>",
                "</a>"
            ].join("");
        }).join("");

        const advantages = [
            { icon: '<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>', n: 1 },
            { icon: '<path d="M2 12h20M12 2v20M7 7l10 10"/>', n: 2 },
            { icon: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>', n: 3 },
            { icon: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', n: 4 }
        ].map(function (a) {
            return [
                '<div class="advantage reveal">',
                '  <div class="advantage-icon"><svg viewBox="0 0 24 24" aria-hidden="true">' + a.icon + "</svg></div>",
                "  <div>",
                "    <h3>" + t("adv." + a.n + ".title") + "</h3>",
                "    <p>" + t("adv." + a.n + ".text") + "</p>",
                "  </div>",
                "</div>"
            ].join("");
        }).join("");

        return [
            '<section class="hero" id="hero" aria-label="' + t("nav.home") + '">',
            "  " + slides,
            '  <div class="hero-dots" role="tablist">',
            '    <button class="hero-dot is-active" data-hero="0" aria-label="Slide 1"></button>',
            '    <button class="hero-dot" data-hero="1" aria-label="Slide 2"></button>',
            '    <button class="hero-dot" data-hero="2" aria-label="Slide 3"></button>',
            "  </div>",
            '  <div class="hero-counter"><b>01</b> / 03</div>',
            "</section>",

            '<section class="section">',
            '  <div class="container">',
            '    <div class="section-head reveal">',
            '      <span class="kicker">' + t("home.catKicker") + "</span>",
            '      <h2 class="section-title">' + t("home.catTitle") + "</h2>",
            '      <p class="section-sub">' + t("home.catSub") + "</p>",
            "    </div>",
            '    <div class="category-grid">' + categories + "</div>",
            "  </div>",
            "</section>",

            '<section class="advantages">' + advantages + "</section>",

            '<section class="section">',
            '  <div class="container">',
            '    <div class="section-head center reveal">',
            '      <span class="kicker">' + t("home.featKicker") + "</span>",
            '      <h2 class="section-title">' + t("home.featTitle") + "</h2>",
            '      <p class="section-sub">' + t("home.featSub") + "</p>",
            "    </div>",
            '    <div class="product-grid">' + productGrid(featured) + "</div>",
            '    <div style="text-align:center;margin-top:52px">',
            '      <a href="#/catalog" class="link-underline">' + t("home.viewAll") + " →</a>",
            "    </div>",
            "  </div>",
            "</section>",

            '<section class="section section-soft">',
            '  <div class="container split">',
            '    <div class="split-media reveal">',
            '      <img src="' + IMG.interior3 + '" alt="Poliform interior" loading="lazy">',
            '      <div class="floating-card"><b>80+</b><span>' + t("stat.years.l") + "</span></div>",
            "    </div>",
            '    <div class="split-body reveal">',
            '      <span class="kicker">' + t("home.storyKicker") + "</span>",
            '      <h2 class="section-title">' + t("home.storyTitle") + "</h2>",
            '      <p style="margin-top:22px">' + t("home.storyText1") + "</p>",
            "      <p>" + t("home.storyText2") + "</p>",
            '      <a href="#/about" class="btn btn-outline">' + t("home.storyBtn") + "</a>",
            "    </div>",
            "  </div>",
            "</section>",

            '<section class="cta-band">',
            '  <div class="cta-bg" style="background-image:url(\'' + IMG.interior3 + '\')"></div>',
            '  <div class="cta-inner container">',
            '    <h2>' + t("home.ctaTitle") + "</h2>",
            "    <p>" + t("home.ctaText") + "</p>",
            '    <div class="btn-row">',
            '      <a href="#/contacts" class="btn btn-white">' + t("home.ctaBtn") + "</a>",
            '      <a href="#/contacts" class="btn btn-ghost-light">' + t("home.ctaSecond") + "</a>",
            "    </div>",
            "  </div>",
            "</section>"
        ].join("");
    }

    /* ---------- Hero slider ---------- */
    function initHero() {
        heroApi = null;
        const hero = document.getElementById("hero");
        if (!hero) return;

        const slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
        const dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
        const counter = hero.querySelector(".hero-counter b");
        let index = 0;
        let timer = null;

        function activate(i) {
            index = i;
            slides.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
            dots.forEach(function (d, n) { d.classList.toggle("is-active", n === i); });
            if (counter) counter.textContent = String(i + 1).padStart(2, "0");
        }

        function schedule() {
            clearInterval(timer);
            timer = setInterval(function () {
                activate((index + 1) % slides.length);
            }, 7000);
        }

        heroApi = {
            show: function (i) { activate(i); schedule(); },
            stop: function () { clearInterval(timer); }
        };

        schedule();
    }

    /* ---------- Catalog ---------- */
    function resetCatalog() {
        state.catalog = { category: [], collection: [], material: [], designer: [], sort: "featured", visible: 6 };
    }

    function filterGroup(key, label, options, openFirst) {
        const checks = options.map(function (o) {
            return '<label class="check"><input type="checkbox" data-filter="' + key + '" value="' + o.value + '"><span>' + o.label + "</span></label>";
        }).join("");
        return [
            '<div class="filter-group ' + (openFirst ? "is-open" : "") + '">',
            '  <button class="filter-head" data-action="toggle-filter">' + label + '<span class="plus"></span></button>',
            '  <div class="filter-panel"><div><div class="filter-options">' + checks + "</div></div></div>",
            "</div>"
        ].join("");
    }

    function viewCatalog() {
        const categoryOptions = CATEGORIES.map(function (c) {
            return { value: c.id, label: t("cat." + c.id) };
        });
        const materialOptions = MATERIALS.map(function (m) {
            return { value: m, label: t("material." + m) };
        });
        const collectionOptions = COLLECTIONS.map(function (c) {
            return { value: c, label: c };
        });
        const designerOptions = DESIGNERS.map(function (d) {
            return { value: d, label: d };
        });

        return [
            '<section class="page-hero">',
            '  <div class="page-hero-bg" style="background-image:url(\'' + IMG.interior5 + '\')"></div>',
            '  <div class="container">',
            '    <span class="kicker">' + t("catalog.kicker") + "</span>",
            "    <h1>" + t("catalog.title") + "</h1>",
            "    <p>" + t("catalog.sub") + "</p>",
            "  </div>",
            "</section>",
            '<section class="section">',
            '  <div class="container catalog-layout">',
            '    <aside class="catalog-sidebar" aria-label="' + t("filters.title") + '">',
            '      <div class="sidebar-head">',
            "        <h3>" + t("filters.title") + "</h3>",
            '        <button class="sidebar-clear" data-action="clear-filters">' + t("filters.clear") + "</button>",
            "      </div>",
            filterGroup("category", t("filter.category"), categoryOptions, true),
            filterGroup("designer", t("filter.designer"), designerOptions, false),
            filterGroup("material", t("filter.material"), materialOptions, false),
            filterGroup("collection", t("filter.collection"), collectionOptions, false),
            "    </aside>",
            '    <div class="catalog-main">',
            '      <div class="catalog-toolbar">',
            '        <span class="catalog-count" id="catalog-count"></span>',
            '        <div class="sort-wrap">',
            '          <label for="catalog-sort">' + t("catalog.sort") + "</label>",
            '          <select class="select" id="catalog-sort">',
            '            <option value="featured">' + t("sort.featured") + "</option>",
            '            <option value="priceAsc">' + t("sort.priceAsc") + "</option>",
            '            <option value="priceDesc">' + t("sort.priceDesc") + "</option>",
            '            <option value="name">' + t("sort.name") + "</option>",
            "          </select>",
            "        </div>",
            "      </div>",
            '      <div class="product-grid" id="catalog-grid"></div>',
            '      <div class="load-more-wrap" id="catalog-more"></div>',
            "    </div>",
            "  </div>",
            "</section>"
        ].join("");
    }

    function filteredProducts() {
        const f = state.catalog;
        const list = PRODUCTS.filter(function (p) {
            return (!f.category.length || f.category.indexOf(p.category) !== -1) &&
                (!f.material.length || f.material.indexOf(p.material) !== -1) &&
                (!f.collection.length || f.collection.indexOf(p.collection) !== -1) &&
                (!f.designer.length || f.designer.indexOf(p.designer) !== -1);
        });
        switch (f.sort) {
            case "priceAsc":
                list.sort(function (a, b) { return a.price - b.price; });
                break;
            case "priceDesc":
                list.sort(function (a, b) { return b.price - a.price; });
                break;
            case "name":
                list.sort(function (a, b) { return a.name.localeCompare(b.name); });
                break;
            default:
                list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
        }
        return list;
    }

    function updateCatalogMeta(list, shown) {
        const count = document.getElementById("catalog-count");
        if (count) {
            count.innerHTML = t("catalog.results", { shown: shown, total: list.length });
        }
        const more = document.getElementById("catalog-more");
        if (!more) return;
        if (list.length > shown) {
            more.innerHTML = '<button class="btn btn-primary btn-load-more" data-action="load-more">' +
                '<span class="spinner"></span><span class="btn-label">' + t("catalog.showMore") + "</span></button>";
        } else {
            more.innerHTML = "";
        }
    }

    function renderCatalogGrid() {
        const grid = document.getElementById("catalog-grid");
        if (!grid) return;
        const list = filteredProducts();
        const visible = list.slice(0, state.catalog.visible);

        grid.innerHTML = visible.length
            ? productGrid(visible)
            : '<div class="empty-state reveal is-visible"><p>' + t("catalog.empty") + "</p>" +
              '<button class="btn btn-outline" data-action="clear-filters">' + t("catalog.reset") + "</button></div>";

        updateCatalogMeta(list, visible.length);
        initReveal(grid);
        /* Cards above the viewport must not stay hidden after a filter change */
        if (window.scrollY > 240) {
            grid.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
        }
    }

    function loadMore(button) {
        if (button.classList.contains("is-loading")) return;
        const label = button.querySelector(".btn-label");
        label.textContent = t("catalog.loading");
        button.classList.add("is-loading");

        setTimeout(function () {
            const list = filteredProducts();
            const grid = document.getElementById("catalog-grid");
            const shown = grid.querySelectorAll(".product-card").length;
            const next = list.slice(shown, shown + 6);

            if (next.length) {
                grid.insertAdjacentHTML("beforeend", next.map(function (p, i) {
                    return productCard(p, shown + i);
                }).join(""));
            }
            state.catalog.visible = shown + next.length;
            updateCatalogMeta(list, state.catalog.visible);
            initReveal(grid);
        }, 650);
    }

    function clearFilters() {
        resetCatalog();
        document.querySelectorAll("[data-filter]").forEach(function (cb) { cb.checked = false; });
        const sort = document.getElementById("catalog-sort");
        if (sort) sort.value = "featured";
        renderCatalogGrid();
    }

    /* ---------- Product detail ---------- */
    function viewProduct(id) {
        const p = productById(id);
        if (!p) {
            return [
                '<section class="section">',
                '  <div class="container" style="text-align:center;padding-block:80px">',
                '    <h1 class="section-title">404</h1>',
                '    <p class="section-sub" style="margin-inline:auto;margin-bottom:24px">' + t("catalog.empty") + "</p>",
                '    <a href="#/catalog" class="btn btn-primary">' + t("product.back") + "</a>",
                "  </div>",
                "</section>"
            ].join("");
        }

        let related = PRODUCTS.filter(function (x) { return x.id !== p.id && x.category === p.category; });
        if (related.length < 3) {
            related = related.concat(PRODUCTS.filter(function (x) {
                return x.id !== p.id && related.indexOf(x) === -1;
            }));
        }
        related = related.slice(0, 3);

        const desc = p.desc[state.lang] || p.desc.en;

        const thumbs = p.images.map(function (img, i) {
            return '<button class="gallery-thumb ' + (i === 0 ? "is-active" : "") + '" data-action="gallery" data-src="' + img + '" aria-label="' + p.name + " " + (i + 1) + '">' +
                '<img src="' + img + '" alt=""></button>';
        }).join("");

        const colors = ["sand", "charcoal", "navy", "olive"].map(function (c, i) {
            return '<button class="swatch ' + (i === 0 ? "is-active" : "") + '" data-color="' + c + '" title="' + t("color." + c) + '" aria-label="' + t("color." + c) + '"></button>';
        }).join("");

        return [
            '<div class="container">',
            '  <nav class="breadcrumbs">',
            '    <a href="#/home">' + t("nav.home") + '</a><span class="sep">/</span>',
            '    <a href="#/catalog">' + t("nav.catalog") + '</a><span class="sep">/</span>',
            "    <span>" + p.name + "</span>",
            "  </nav>",
            "</div>",
            '<section class="container product-detail">',
            '  <div class="gallery">',
            '    <div class="gallery-main"><img id="gallery-main-img" src="' + p.images[0] + '" alt="' + p.name + '"></div>',
            '    <div class="gallery-thumbs">' + thumbs + "</div>",
            "  </div>",
            '  <div class="product-info">',
            '    <span class="kicker">' + p.collection + " · " + t("product.configurable") + "</span>",
            '    <h1 class="product-title">' + p.name + "</h1>",
            '    <p class="product-byline">' + t("product.by") + " <b>" + p.designer + "</b></p>",
            '    <div class="product-price-lg">' + money(p.price) + "</div>",
            '    <p class="product-price-note">' + t("product.priceNote") + "</p>",
            '    <p class="product-desc">' + desc + "</p>",

            '    <div class="option-group">',
            '      <div class="option-label">' + t("product.size") + '<span id="size-value">' + t("size.standard") + "</span></div>",
            '      <div class="option-list" id="pd-size">',
            '        <button class="option-pill is-active" data-size="standard">' + t("size.standard") + "</button>",
            '        <button class="option-pill" data-size="large">' + t("size.large") + "</button>",
            '        <button class="option-pill" data-size="custom">' + t("size.custom") + "</button>",
            "      </div>",
            "    </div>",

            '    <div class="option-group">',
            '      <div class="option-label">' + t("product.color") + '<span id="color-value">' + t("color.sand") + "</span></div>",
            '      <div class="option-list" id="pd-color">' + colors + "</div>",
            "    </div>",

            '    <div class="detail-buy">',
            '      <div class="qty">',
            '        <button data-action="pd-qty" data-step="-1" aria-label="−">−</button>',
            '        <output id="pd-qty">1</output>',
            '        <button data-action="pd-qty" data-step="1" aria-label="+">+</button>',
            "      </div>",
            '      <button class="btn btn-primary" data-action="add-cart-detail" data-id="' + p.id + '">' + t("product.add") + "</button>",
            "    </div>",

            '    <div class="detail-meta">',
            "      <div><span>" + t("product.category") + "</span><b>" + t("cat." + p.category) + "</b></div>",
            "      <div><span>" + t("product.material") + "</span><b>" + t("material." + p.material) + "</b></div>",
            "      <div><span>" + t("product.dimensions") + "</span><b>" + p.dims + "</b></div>",
            "      <div><span>" + t("product.collection") + "</span><b>" + p.collection + "</b></div>",
            "    </div>",

            '    <div class="accordion">',
            '      <div class="accordion-item is-open">',
            '        <button class="accordion-head" data-action="accordion">' + t("product.description") + '<span class="plus"></span></button>',
            '        <div class="accordion-panel"><div><p>' + desc + "</p></div></div>",
            "      </div>",
            '      <div class="accordion-item">',
            '        <button class="accordion-head" data-action="accordion">' + t("product.specs") + '<span class="plus"></span></button>',
            '        <div class="accordion-panel"><div><ul>',
            "          <li>" + t("product.designer") + "<b>" + p.designer + "</b></li>",
            "          <li>" + t("product.material") + "<b>" + t("material." + p.material) + "</b></li>",
            "          <li>" + t("product.dimensions") + "<b>" + p.dims + "</b></li>",
            "          <li>" + t("product.collection") + "<b>" + p.collection + "</b></li>",
            "        </ul></div></div>",
            "      </div>",
            "    </div>",
            "  </div>",
            "</section>",

            '<section class="section section-soft">',
            '  <div class="container">',
            '    <div class="section-head center reveal">',
            '      <h2 class="section-title">' + t("product.related") + "</h2>",
            "    </div>",
            '    <div class="product-grid">' + productGrid(related) + "</div>",
            "  </div>",
            "</section>"
        ].join("");
    }

    /* ---------- About ---------- */
    function viewAbout() {
        const timeline = [1, 2, 3, 4].map(function (n) {
            return [
                '<div class="timeline-item reveal">',
                '  <div class="timeline-year">' + t("tl." + n + ".year") + "</div>",
                '  <div class="timeline-body">',
                "    <h3>" + t("tl." + n + ".title") + "</h3>",
                "    <p>" + t("tl." + n + ".text") + "</p>",
                "  </div>",
                "</div>"
            ].join("");
        }).join("");

        return [
            '<section class="page-hero">',
            '  <div class="page-hero-bg" style="background-image:url(\'' + IMG.interior2 + '\')"></div>',
            '  <div class="container">',
            '    <span class="kicker">' + t("about.kicker") + "</span>",
            "    <h1>" + t("about.title") + "</h1>",
            "    <p>" + t("about.lead") + "</p>",
            "  </div>",
            "</section>",

            '<section class="section">',
            '  <div class="container about-lead">',
            '    <div class="reveal">',
            '      <span class="kicker">1942 — 2026</span>',
            '      <h2 class="section-title">' + t("home.storyTitle") + "</h2>",
            "    </div>",
            '    <div class="reveal">',
            "      <p>" + t("about.p1") + "</p>",
            "      <p>" + t("about.p2") + "</p>",
            "      <p>" + t("about.p3") + "</p>",
            "    </div>",
            "  </div>",
            "</section>",

            '<section class="stats">',
            '  <div class="stat"><b>' + t("stat.years.v") + "</b><span>" + t("stat.years.l") + "</span></div>",
            '  <div class="stat"><b>' + t("stat.showrooms.v") + "</b><span>" + t("stat.showrooms.l") + "</span></div>",
            '  <div class="stat"><b>' + t("stat.countries.v") + "</b><span>" + t("stat.countries.l") + "</span></div>",
            '  <div class="stat"><b>' + t("stat.designers.v") + "</b><span>" + t("stat.designers.l") + "</span></div>",
            "</section>",

            '<section class="section">',
            '  <div class="container">',
            '    <div class="about-gallery reveal">',
            '      <figure><img src="' + IMG.interior2 + '" alt="Living room" loading="lazy"></figure>',
            '      <figure><img src="' + IMG.cabinet3 + '" alt="Storage" loading="lazy"></figure>',
            '      <figure><img src="' + IMG.interior5 + '" alt="Workspace" loading="lazy"></figure>',
            "    </div>",
            "  </div>",
            "</section>",

            '<section class="section section-soft">',
            '  <div class="container">',
            '    <div class="section-head reveal">',
            '      <span class="kicker">' + t("about.kicker") + "</span>",
            '      <h2 class="section-title">' + t("about.valuesTitle") + "</h2>",
            "    </div>",
            '    <div class="values-grid">',
            '      <div class="value-card reveal"><div class="value-num">01</div><h3>' + t("value.1.title") + "</h3><p>" + t("value.1.text") + "</p></div>",
            '      <div class="value-card reveal"><div class="value-num">02</div><h3>' + t("value.2.title") + "</h3><p>" + t("value.2.text") + "</p></div>",
            '      <div class="value-card reveal"><div class="value-num">03</div><h3>' + t("value.3.title") + "</h3><p>" + t("value.3.text") + "</p></div>",
            "    </div>",
            "  </div>",
            "</section>",

            '<section class="section">',
            '  <div class="container">',
            '    <div class="section-head reveal">',
            '      <span class="kicker">' + t("about.timelineTitle") + "</span>",
            '      <h2 class="section-title">' + t("about.timelineTitle") + "</h2>",
            "    </div>",
            '    <div class="timeline">' + timeline + "</div>",
            "  </div>",
            "</section>",

            '<section class="cta-band">',
            '  <div class="cta-bg" style="background-image:url(\'' + IMG.interior3 + '\')"></div>',
            '  <div class="cta-inner container">',
            "    <h2>" + t("about.ctaTitle") + "</h2>",
            "    <p>" + t("about.ctaText") + "</p>",
            '    <a href="#/contacts" class="btn btn-white">' + t("about.ctaBtn") + "</a>",
            "  </div>",
            "</section>"
        ].join("");
    }

    /* ---------- Contacts ---------- */
    function viewContacts() {
        const showrooms = [
            { key: "milan", address: "Via della Spiga 28, 20121 Milano", tag: "IT" },
            { key: "london", address: "12 Pimlico Road, London SW1W 8LJ", tag: "UK" },
            { key: "dubai", address: "Alserkal Avenue, Warehouse 8, Dubai", tag: "AE" }
        ].map(function (s) {
            return [
                '<div class="showroom">',
                '  <div class="showroom-flag">' + s.tag + "</div>",
                "  <div>",
                "    <h3>" + t("showroom." + s.key) + "</h3>",
                "    <p>" + s.address + "</p>",
                "    <p>" + t("contacts.hours") + "</p>",
                "  </div>",
                "</div>"
            ].join("");
        }).join("");

        return [
            '<section class="page-hero">',
            '  <div class="page-hero-bg" style="background-image:url(\'' + IMG.interior1 + '\')"></div>',
            '  <div class="container">',
            '    <span class="kicker">' + t("contacts.kicker") + "</span>",
            "    <h1>" + t("contacts.title") + "</h1>",
            "    <p>" + t("contacts.lead") + "</p>",
            "  </div>",
            "</section>",

            '<section class="section">',
            '  <div class="container contact-layout">',
            '    <div class="contact-form-card reveal">',
            "      <h2>" + t("contacts.formTitle") + "</h2>",
            '      <form id="contact-form" novalidate>',
            '        <div class="form-success" id="contact-success">' + t("form.success") + "</div>",
            '        <div class="field"><label for="cf-name">' + t("form.name") + '</label><input id="cf-name" type="text" required autocomplete="name"></div>',
            '        <div class="field"><label for="cf-email">' + t("form.email") + '</label><input id="cf-email" type="email" required autocomplete="email"></div>',
            '        <div class="field"><label for="cf-message">' + t("form.message") + '</label><textarea id="cf-message" required></textarea></div>',
            '        <button type="submit" class="btn btn-primary btn-block">' + t("form.send") + "</button>",
            "      </form>",
            "    </div>",

            '    <div>',
            '      <h2 class="section-title reveal" style="font-size:30px;margin-bottom:26px">' + t("contacts.showrooms") + "</h2>",
            '      <div class="showrooms reveal">' + showrooms + "</div>",
            '      <div class="contact-note reveal">',
            '        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
            "        <span>" + t("contacts.hours") + " · " + t("contacts.phone") + ": <b>+39 02 1234 5678</b></span>",
            "      </div>",
            "    </div>",
            "  </div>",

            '  <div class="container">',
            '    <div class="map-band reveal">',
            '      <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2000&auto=format&fit=crop" alt="Map" loading="lazy">',
            '      <div class="map-caption"><b>' + t("showroom.milan") + "</b><span>" + t("contacts.mapCaption") + "</span></div>",
            "    </div>",
            "  </div>",
            "</section>"
        ].join("");
    }

    /* ---------- Cart / Wishlist rendering ---------- */
    function cartTotal() {
        return state.cart.reduce(function (sum, item) {
            const p = productById(item.id);
            return sum + (p ? p.price * item.qty : 0);
        }, 0);
    }

    function renderCart() {
        const body = document.getElementById("cart-body");
        const foot = document.getElementById("cart-foot");
        if (!body) return;

        if (!state.cart.length) {
            body.innerHTML = '<div class="cart-empty"><p>' + t("cart.empty") + "</p>" +
                '<a href="#/catalog" class="btn btn-primary" data-close="cart-modal">' + t("cart.emptyBtn") + "</a></div>";
            foot.innerHTML = "";
            return;
        }

        body.innerHTML = state.cart.map(function (item) {
            const p = productById(item.id);
            if (!p) return "";
            return [
                '<div class="cart-item">',
                '  <img class="cart-item-img" src="' + p.images[0] + '" alt="' + p.name + '">',
                "  <div>",
                '    <div class="cart-item-name">' + p.name + "</div>",
                '    <div class="cart-item-meta">' + t("size." + item.size) + " · " + t("color." + item.color) + "</div>",
                '    <div class="cart-item-price">' + money(p.price * item.qty) + "</div>",
                "  </div>",
                '  <div class="cart-item-side">',
                '    <div class="cart-qty">',
                '      <button data-action="cart-dec" data-key="' + item.key + '" aria-label="−">−</button>',
                "      <span>" + item.qty + "</span>",
                '      <button data-action="cart-inc" data-key="' + item.key + '" aria-label="+">+</button>',
                "    </div>",
                '    <button class="cart-remove" data-action="cart-remove" data-key="' + item.key + '">' + t("cart.remove") + "</button>",
                "  </div>",
                "</div>"
            ].join("");
        }).join("");

        foot.innerHTML = [
            '<div class="cart-total-row"><span>' + t("cart.subtotal") + "</span><b>" + money(cartTotal()) + "</b></div>",
            '<button class="btn btn-primary btn-block" data-action="checkout">' + t("cart.checkout") + "</button>",
            '<p class="cart-note">' + t("cart.note") + "</p>",
            '<button class="cart-continue" data-close="cart-modal">' + t("cart.continue") + "</button>"
        ].join("");
    }

    function renderWishlist() {
        const body = document.getElementById("wishlist-body");
        if (!body) return;

        if (!state.wish.length) {
            body.innerHTML = '<div class="cart-empty"><p>' + t("wishlist.empty") + "</p>" +
                '<a href="#/catalog" class="btn btn-primary" data-close="wishlist-modal">' + t("cart.emptyBtn") + "</a></div>";
            return;
        }

        body.innerHTML = state.wish.map(function (id) {
            const p = productById(id);
            if (!p) return "";
            return [
                '<div class="cart-item">',
                '  <a href="#/product/' + p.id + '" data-close="wishlist-modal"><img class="cart-item-img" src="' + p.images[0] + '" alt="' + p.name + '"></a>',
                "  <div>",
                '    <a href="#/product/' + p.id + '" data-close="wishlist-modal" class="cart-item-name">' + p.name + "</a>",
                '    <div class="cart-item-meta">' + p.designer + "</div>",
                '    <div class="cart-item-price">' + money(p.price) + "</div>",
                "  </div>",
                '  <div class="cart-item-side">',
                '    <button class="icon-ghost" data-action="add-cart" data-id="' + p.id + '" aria-label="' + t("product.add") + '">' + ICONS.bag + "</button>",
                '    <button class="cart-remove" data-action="toggle-wish" data-id="' + p.id + '">' + t("cart.remove") + "</button>",
                "  </div>",
                "</div>"
            ].join("");
        }).join("");
    }

    /* ---------- Cart actions ---------- */
    function addToCart(id, qty, size, color) {
        const p = productById(id);
        if (!p) return;
        qty = qty || 1;
        size = size || "standard";
        color = color || "sand";
        const key = id + "|" + size + "|" + color;
        const existing = state.cart.find(function (i) { return i.key === key; });
        if (existing) {
            existing.qty += qty;
        } else {
            state.cart.push({ key: key, id: id, qty: qty, size: size, color: color });
        }
        saveCart();
        showToast(t("toast.added"));
    }

    function toggleWish(id) {
        const i = state.wish.indexOf(id);
        if (i === -1) {
            state.wish.push(id);
            saveWish();
            showToast(t("toast.wishlistAdd"));
        } else {
            state.wish.splice(i, 1);
            saveWish();
            showToast(t("toast.wishlistRemove"));
        }
        document.querySelectorAll('[data-action="toggle-wish"][data-id="' + id + '"]').forEach(function (btn) {
            btn.classList.toggle("is-active", state.wish.indexOf(id) !== -1);
        });
        const wishModal = document.getElementById("wishlist-modal");
        if (wishModal && wishModal.classList.contains("is-open")) renderWishlist();
    }

    /* ---------- Render / route ---------- */
    function setActiveNav(page) {
        const key = page === "product" ? "catalog" : page;
        document.querySelectorAll(".nav a").forEach(function (a) {
            a.classList.toggle("is-active", a.dataset.nav === key);
        });
    }

    function renderRoute(route) {
        if (state.observer) state.observer.disconnect();
        applyTranslations();
        setActiveNav(route.page);

        let title = "Italian Furniture";
        if (route.page === "home") {
            app.innerHTML = viewHome();
            initHero();
        } else if (route.page === "catalog") {
            app.innerHTML = viewCatalog();
            const sort = document.getElementById("catalog-sort");
            if (sort) sort.value = state.catalog.sort;
            renderCatalogGrid();
            title = t("catalog.title");
        } else if (route.page === "product") {
            const p = productById(route.id);
            app.innerHTML = viewProduct(route.id);
            title = p ? p.name : "Catalog";
        } else if (route.page === "about") {
            app.innerHTML = viewAbout();
            title = t("nav.about");
        } else if (route.page === "contacts") {
            app.innerHTML = viewContacts();
            title = t("nav.contacts");
        } else {
            app.innerHTML = viewHome();
            initHero();
        }

        document.title = "Poliform — " + title;
        initReveal(app);
    }

    function onRoute(keepScroll) {
        if (heroApi) {
            heroApi.stop();
            heroApi = null;
        }

        const route = parseRoute();

        if (!keepScroll && route.page === "catalog") {
            resetCatalog();
            const cat = route.params.get("cat");
            if (cat && ["sofas", "armchairs", "tables", "storage"].indexOf(cat) !== -1) {
                state.catalog.category = [cat];
            }
        }

        renderRoute(route);

        if (!keepScroll) window.scrollTo(0, 0);
        document.body.classList.remove("nav-open");
        const toggle = document.getElementById("menu-toggle");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
    }

    /* ---------- Actions ---------- */
    function handleAction(el, event) {
        const action = el.dataset.action;

        switch (action) {
            case "toggle-filter": {
                el.parentElement.classList.toggle("is-open");
                break;
            }
            case "clear-filters":
                clearFilters();
                break;
            case "load-more":
                loadMore(el);
                break;
            case "add-cart":
                addToCart(el.dataset.id, 1, "standard", "sand");
                break;
            case "toggle-wish":
                toggleWish(el.dataset.id);
                break;
            case "pd-qty": {
                const out = document.getElementById("pd-qty");
                if (!out) break;
                let value = parseInt(out.textContent, 10) || 1;
                value += parseInt(el.dataset.step, 10);
                value = Math.max(1, Math.min(20, value));
                out.textContent = value;
                break;
            }
            case "add-cart-detail": {
                const sizeBtn = document.querySelector("#pd-size .option-pill.is-active");
                const colorBtn = document.querySelector("#pd-color .swatch.is-active");
                const qtyOut = document.getElementById("pd-qty");
                const qty = qtyOut ? parseInt(qtyOut.textContent, 10) || 1 : 1;
                addToCart(
                    el.dataset.id,
                    qty,
                    sizeBtn ? sizeBtn.dataset.size : "standard",
                    colorBtn ? colorBtn.dataset.color : "sand"
                );
                break;
            }
            case "accordion":
                el.parentElement.classList.toggle("is-open");
                break;
            case "gallery": {
                const main = document.getElementById("gallery-main-img");
                if (main) main.src = el.dataset.src;
                document.querySelectorAll(".gallery-thumb").forEach(function (b) {
                    b.classList.toggle("is-active", b === el);
                });
                break;
            }
            case "cart-inc":
            case "cart-dec": {
                const item = state.cart.find(function (i) { return i.key === el.dataset.key; });
                if (!item) break;
                item.qty += action === "cart-inc" ? 1 : -1;
                if (item.qty <= 0) {
                    state.cart = state.cart.filter(function (i) { return i.key !== item.key; });
                }
                saveCart();
                renderCart();
                break;
            }
            case "cart-remove":
                state.cart = state.cart.filter(function (i) { return i.key !== el.dataset.key; });
                saveCart();
                renderCart();
                break;
            case "checkout":
                showToast(t("toast.checkout"));
                break;
        }
    }

    /* ---------- Listeners ---------- */
    document.getElementById("lang-current").addEventListener("click", function () {
        const sw = document.getElementById("lang-switch");
        const isOpen = sw.classList.toggle("open");
        this.setAttribute("aria-expanded", String(isOpen));
    });

    document.getElementById("menu-toggle").addEventListener("click", function () {
        const open = document.body.classList.toggle("nav-open");
        this.setAttribute("aria-expanded", String(open));
    });

    document.getElementById("main-nav").addEventListener("click", function (e) {
        if (e.target.closest("a")) {
            document.body.classList.remove("nav-open");
            document.getElementById("menu-toggle").setAttribute("aria-expanded", "false");
        }
    });

    document.getElementById("open-login").addEventListener("click", function () {
        openModal("login-modal");
    });

    document.getElementById("open-cart").addEventListener("click", function () {
        renderCart();
        openModal("cart-modal");
    });

    document.getElementById("open-wishlist").addEventListener("click", function () {
        renderWishlist();
        openModal("wishlist-modal");
    });

    document.querySelectorAll(".modal").forEach(function (modal) {
        modal.addEventListener("click", function (e) {
            if (e.target === modal) closeModal(modal.id);
        });
    });

    document.addEventListener("click", function (e) {
        /* Language dropdown */
        if (!e.target.closest("#lang-switch")) {
            document.getElementById("lang-switch").classList.remove("open");
            document.getElementById("lang-current").setAttribute("aria-expanded", "false");
        }

        const langBtn = e.target.closest("[data-lang]");
        if (langBtn) {
            setLang(langBtn.dataset.lang);
            return;
        }

        const closeBtn = e.target.closest("[data-close]");
        if (closeBtn) {
            e.preventDefault();
            closeModal(closeBtn.dataset.close);
            if (closeBtn.tagName === "A" && closeBtn.getAttribute("href")) {
                location.hash = closeBtn.getAttribute("href");
            }
            return;
        }

        const heroDot = e.target.closest("[data-hero]");
        if (heroDot && heroApi) {
            heroApi.show(parseInt(heroDot.dataset.hero, 10));
            return;
        }

        const sizeBtn = e.target.closest("[data-size]");
        if (sizeBtn) {
            document.querySelectorAll("#pd-size .option-pill").forEach(function (b) {
                b.classList.toggle("is-active", b === sizeBtn);
            });
            const label = document.getElementById("size-value");
            if (label) label.textContent = t("size." + sizeBtn.dataset.size);
            return;
        }

        const colorBtn = e.target.closest("[data-color]");
        if (colorBtn) {
            document.querySelectorAll("#pd-color .swatch").forEach(function (b) {
                b.classList.toggle("is-active", b === colorBtn);
            });
            const label = document.getElementById("color-value");
            if (label) label.textContent = t("color." + colorBtn.dataset.color);
            return;
        }

        const actionEl = e.target.closest("[data-action]");
        if (actionEl) handleAction(actionEl, e);
    });

    document.addEventListener("change", function (e) {
        if (e.target.id === "catalog-sort") {
            state.catalog.sort = e.target.value;
            state.catalog.visible = 6;
            renderCatalogGrid();
            return;
        }

        if (e.target.matches("[data-filter]")) {
            const key = e.target.dataset.filter;
            const value = e.target.value;
            const arr = state.catalog[key];
            if (!arr) return;
            if (e.target.checked) {
                if (arr.indexOf(value) === -1) arr.push(value);
            } else {
                const i = arr.indexOf(value);
                if (i !== -1) arr.splice(i, 1);
            }
            state.catalog.visible = 6;
            renderCatalogGrid();
        }
    });

    document.addEventListener("submit", function (e) {
        if (e.target.id === "login-form") {
            e.preventDefault();
            const form = e.target;
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            closeModal("login-modal");
            form.reset();
            showToast(t("toast.login"));
            return;
        }

        if (e.target.id === "newsletter-form") {
            e.preventDefault();
            const input = document.getElementById("newsletter-email");
            if (input && !input.value) {
                input.reportValidity();
                return;
            }
            e.target.reset();
            showToast(t("toast.subscribed"));
            return;
        }

        if (e.target.id === "contact-form") {
            e.preventDefault();
            const form = e.target;
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            const success = document.getElementById("contact-success");
            if (success) success.classList.add("is-visible");
            form.reset();
            showToast(t("toast.contact"));
        }
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            closeAllModals();
            document.getElementById("lang-switch").classList.remove("open");
        }
    });

    window.addEventListener("scroll", function () {
        const header = document.getElementById("site-header");
        if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);

        const bg = document.querySelector(".hero-slide.is-active .hero-bg");
        if (bg) bg.style.transform = "translateY(" + (window.scrollY * 0.16) + "px) scale(1.08)";
    }, { passive: true });

    window.addEventListener("hashchange", function () { onRoute(false); });

    /* ---------- Boot ---------- */
    html.lang = state.lang;
    html.dir = state.lang === "ar" ? "rtl" : "ltr";
    markLangOptions();
    applyTranslations();
    updateBadges();
    onRoute(false);
})();
