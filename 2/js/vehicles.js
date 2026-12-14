/* AURUM Motors — vehicle data access, search, favorites, CRUD */

(function () {
  "use strict";

  function currentUid() {
    var user = window.Auth ? Auth.currentUser() : null;
    return user ? user.id : "guest";
  }

  function safe(v) {
    if (!v) return v;
    var copy = Object.assign({}, v);
    if (!copy.status) copy.status = "active";
    if (!copy.images || !copy.images.length) {
      copy.images = [CAR_DATA.photo("1503376780353-7e6692767b70")];
    }
    return copy;
  }

  function getAll(options) {
    options = options || {};
    var seed = CAR_DATA.vehicles.map(function (v) {
      return safe(Object.assign({}, v, { source: "seed", ownerId: null }));
    });
    var mine = Store.getListings().map(function (v) {
      return safe(Object.assign({}, v, { source: "user" }));
    });
    var all = seed.concat(mine);
    if (options.includeSold === false) {
      all = all.filter(function (v) { return v.status !== "sold"; });
    }
    return all;
  }

  function getById(id) {
    var found = getAll().filter(function (v) { return String(v.id) === String(id); })[0];
    return found || null;
  }

  function getMine(uid) {
    uid = uid || currentUid();
    return Store.getListings()
      .filter(function (v) { return v.ownerId === uid; })
      .map(safe);
  }

  function getMineById(id, uid) {
    uid = uid || currentUid();
    return getMine(uid).filter(function (v) { return String(v.id) === String(id); })[0] || null;
  }

  function search(params) {
    params = params || {};
    var list = getAll({ includeSold: params.includeSold === true });

    if (params.q) {
      var q = String(params.q).toLowerCase().trim();
      list = list.filter(function (v) {
        return (v.brand + " " + v.model + " " + v.engine + " " + v.color + " " + v.year)
          .toLowerCase().indexOf(q) !== -1;
      });
    }

    if (params.brand) {
      var brands = Array.isArray(params.brand) ? params.brand : String(params.brand).split(",");
      list = list.filter(function (v) { return brands.indexOf(v.brand) !== -1; });
    }

    if (params.fuel) {
      var fuels = Array.isArray(params.fuel) ? params.fuel : String(params.fuel).split(",");
      list = list.filter(function (v) { return fuels.indexOf(v.fuel) !== -1; });
    }

    if (params.transmission) {
      var transmissions = Array.isArray(params.transmission) ? params.transmission : String(params.transmission).split(",");
      list = list.filter(function (v) { return transmissions.indexOf(v.transmission) !== -1; });
    }

    if (params.body) {
      var bodies = Array.isArray(params.body) ? params.body : String(params.body).split(",");
      list = list.filter(function (v) { return bodies.indexOf(v.body) !== -1; });
    }

    if (params.condition) {
      var conds = Array.isArray(params.condition) ? params.condition : String(params.condition).split(",");
      list = list.filter(function (v) { return conds.indexOf(v.condition) !== -1; });
    }

    if (params.location) {
      var locs = Array.isArray(params.location) ? params.location : String(params.location).split(",");
      list = list.filter(function (v) { return locs.indexOf(v.location) !== -1; });
    }

    if (params.category) {
      var cat = params.category;
      list = list.filter(function (v) {
        if (cat === "electric") return v.fuel === "electric";
        if (cat === "luxury") return !!v.luxury;
        return v.body === cat;
      });
    }

    var minPrice = Number(params.minPrice);
    if (params.minPrice !== undefined && params.minPrice !== "" && !isNaN(minPrice)) {
      list = list.filter(function (v) { return v.price >= minPrice; });
    }
    var maxPrice = Number(params.maxPrice);
    if (params.maxPrice !== undefined && params.maxPrice !== "" && !isNaN(maxPrice)) {
      list = list.filter(function (v) { return v.price <= maxPrice; });
    }
    var minYear = Number(params.minYear);
    if (params.minYear !== undefined && params.minYear !== "" && !isNaN(minYear)) {
      list = list.filter(function (v) { return v.year >= minYear; });
    }
    var maxYear = Number(params.maxYear);
    if (params.maxYear !== undefined && params.maxYear !== "" && !isNaN(maxYear)) {
      list = list.filter(function (v) { return v.year <= maxYear; });
    }
    var maxMileage = Number(params.maxMileage);
    if (params.maxMileage !== undefined && params.maxMileage !== "" && !isNaN(maxMileage)) {
      list = list.filter(function (v) { return v.mileage <= maxMileage; });
    }

    var sort = params.sort || "newest";
    list.sort(function (a, b) {
      switch (sort) {
        case "oldest": return (a.added || 0) - (b.added || 0);
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        case "mileage": return a.mileage - b.mileage;
        case "year-desc": return b.year - a.year;
        default: return (b.added || 0) - (a.added || 0);
      }
    });

    return list;
  }

  function similar(v, limit) {
    if (!v) return [];
    var pool = getAll().filter(function (x) {
      if (String(x.id) === String(v.id)) return false;
      return x.body === v.body || x.brand === v.brand || x.fuel === v.fuel;
    });
    pool.sort(function (a, b) {
      var scoreA = (a.brand === v.brand ? 2 : 0) + (a.body === v.body ? 2 : 0) + (a.fuel === v.fuel ? 1 : 0) - Math.abs(a.price - v.price) / 10000000;
      var scoreB = (b.brand === v.brand ? 2 : 0) + (b.body === v.body ? 2 : 0) + (b.fuel === v.fuel ? 1 : 0) - Math.abs(b.price - v.price) / 10000000;
      return scoreB - scoreA;
    });
    return pool.slice(0, limit || 3);
  }

  function featured(limit) {
    return getAll().filter(function (v) { return v.featured; }).slice(0, limit || 6);
  }

  function recent(limit) {
    return getAll().sort(function (a, b) { return (b.added || 0) - (a.added || 0); }).slice(0, limit || 8);
  }

  function create(data) {
    var user = window.Auth ? Auth.currentUser() : null;
    if (!user) return null;
    var now = Date.now();
    var listing = Object.assign({}, data, {
      id: "ul-" + now,
      ownerId: user.id,
      status: "active",
      listedAt: now,
      added: now,
      views: 0,
      seller: {
        name: user.name,
        type: "private",
        phone: user.phone,
        rating: 5,
        since: new Date(user.createdAt || now).getFullYear()
      }
    });
    var list = Store.getListings();
    list.push(listing);
    Store.saveListings(list);
    return safe(listing);
  }

  function update(id, patch) {
    var user = window.Auth ? Auth.currentUser() : null;
    if (!user) return null;
    var list = Store.getListings();
    var index = -1;
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) { index = i; break; }
    }
    if (index === -1) return null;
    if (list[index].ownerId !== user.id) return null;
    var merged = Object.assign({}, list[index], patch, {
      id: list[index].id,
      ownerId: list[index].ownerId,
      added: list[index].added,
      listedAt: list[index].listedAt,
      views: list[index].views || 0,
      seller: Object.assign({}, list[index].seller, { name: user.name, phone: user.phone })
    });
    list[index] = merged;
    Store.saveListings(list);
    return safe(merged);
  }

  function remove(id) {
    var user = window.Auth ? Auth.currentUser() : null;
    if (!user) return false;
    var list = Store.getListings();
    var next = list.filter(function (v) {
      return !(String(v.id) === String(id) && v.ownerId === user.id);
    });
    if (next.length === list.length) return false;
    Store.saveListings(next);
    return true;
  }

  function setSold(id, sold) {
    var user = window.Auth ? Auth.currentUser() : null;
    if (!user) return null;
    var list = Store.getListings();
    var changed = null;
    list = list.map(function (v) {
      if (String(v.id) === String(id) && v.ownerId === user.id) {
        changed = Object.assign({}, v, { status: sold ? "sold" : "active" });
        return changed;
      }
      return v;
    });
    if (!changed) return null;
    Store.saveListings(list);
    return safe(changed);
  }

  function bumpViews(id) {
    var key = "aurum.views";
    var map = Store.readJSON(key, {});
    map[id] = (Number(map[id]) || 0) + 1;
    Store.writeJSON(key, map);
    return map[id];
  }

  function totalViews(v) {
    var map = Store.readJSON("aurum.views", {});
    return (Number(v.views) || 0) + (Number(map[v.id]) || 0);
  }

  /* ---------- Favorites ---------- */

  function getFavorites() {
    return Store.getFavorites(currentUid());
  }

  function isFavorite(id) {
    return getFavorites().indexOf(id) !== -1;
  }

  function toggleFavorite(id) {
    var uid = currentUid();
    var list = Store.getFavorites(uid);
    var index = list.indexOf(id);
    var saved;
    if (index === -1) { list.push(id); saved = true; }
    else { list.splice(index, 1); saved = false; }
    Store.saveFavorites(uid, list);
    if (window.UI) UI.refreshFavBadge();
    return { saved: saved, count: list.length };
  }

  function favoriteVehicles() {
    var ids = getFavorites();
    return getAll().filter(function (v) { return ids.indexOf(v.id) !== -1; });
  }

  function mergeGuestFavorites(uid) {
    var guest = Store.getFavorites("guest");
    if (!guest.length || !uid) return;
    var mine = Store.getFavorites(uid);
    guest.forEach(function (id) { if (mine.indexOf(id) === -1) mine.push(id); });
    Store.saveFavorites(uid, mine);
    Store.saveFavorites("guest", []);
  }

  function categoryCounts() {
    var all = getAll();
    return {
      sedan: all.filter(function (v) { return v.body === "sedan"; }).length,
      suv: all.filter(function (v) { return v.body === "suv"; }).length,
      coupe: all.filter(function (v) { return v.body === "coupe"; }).length,
      hatchback: all.filter(function (v) { return v.body === "hatchback"; }).length,
      sports: all.filter(function (v) { return v.body === "sports"; }).length,
      electric: all.filter(function (v) { return v.fuel === "electric"; }).length,
      luxury: all.filter(function (v) { return v.luxury; }).length
    };
  }

  window.Vehicles = {
    getAll: getAll,
    getById: getById,
    getMine: getMine,
    getMineById: getMineById,
    search: search,
    similar: similar,
    featured: featured,
    recent: recent,
    create: create,
    update: update,
    remove: remove,
    setSold: setSold,
    bumpViews: bumpViews,
    totalViews: totalViews,
    getFavorites: getFavorites,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    favoriteVehicles: favoriteVehicles,
    mergeGuestFavorites: mergeGuestFavorites,
    categoryCounts: categoryCounts,
    uid: currentUid
  };
})();
