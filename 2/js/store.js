/* AURUM Motors — browser storage layer
   Structured so the same interface can later be swapped for API calls. */

(function () {
  "use strict";

  var memory = {};
  var available = (function () {
    try {
      var k = "__aurum_test__";
      localStorage.setItem(k, "1");
      localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  })();

  var K = {
    lang: "aurum.lang",
    users: "aurum.users",
    session: "aurum.session",
    listings: "aurum.listings",
    seeded: "aurum.seeded.v1",
    contacts: "aurum.contacts",
    newsletter: "aurum.newsletter",
    fav: function (uid) { return "aurum.fav." + (uid || "guest"); },
    threads: function (uid) { return "aurum.threads." + (uid || "guest"); }
  };

  function rawGet(key) {
    if (!available) return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null;
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function rawSet(key, value) {
    if (!available) { memory[key] = value; return; }
    try { localStorage.setItem(key, value); } catch (e) { memory[key] = value; }
  }

  function rawRemove(key) {
    if (!available) { delete memory[key]; return; }
    try { localStorage.removeItem(key); } catch (e) { delete memory[key]; }
  }

  function get(key, fallback) {
    var v = rawGet(key);
    return v === null ? fallback : v;
  }

  function set(key, value) {
    rawSet(key, String(value));
  }

  function readJSON(key, fallback) {
    var v = rawGet(key);
    if (!v) return fallback;
    try {
      var parsed = JSON.parse(v);
      return parsed === null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    rawSet(key, JSON.stringify(value));
  }

  /* ---------- Users & session ---------- */

  function getUsers() {
    var users = readJSON(K.users, []);
    return Array.isArray(users) ? users : [];
  }

  function saveUsers(users) { writeJSON(K.users, users); }

  function findUserByEmail(email) {
    var target = String(email || "").trim().toLowerCase();
    return getUsers().filter(function (u) { return u.email.toLowerCase() === target; })[0] || null;
  }

  function findUserById(id) {
    return getUsers().filter(function (u) { return u.id === id; })[0] || null;
  }

  function addUser(user) {
    var users = getUsers();
    users.push(user);
    saveUsers(users);
    return user;
  }

  function updateUser(user) {
    var users = getUsers().map(function (u) { return u.id === user.id ? user : u; });
    saveUsers(users);
    return user;
  }

  function getSession() {
    var persistent = get(K.session, null);
    if (persistent) return persistent;
    try { return sessionStorage.getItem(K.session); } catch (e) { return null; }
  }

  function setSession(id, remember) {
    rawRemove(K.session);
    try { sessionStorage.removeItem(K.session); } catch (e) { /* ignore */ }
    if (!id) return;
    if (remember === false) {
      try { sessionStorage.setItem(K.session, id); }
      catch (e) { set(K.session, id); }
    } else {
      set(K.session, id);
    }
  }

  /* ---------- Listings ---------- */

  function getListings() {
    var list = readJSON(K.listings, []);
    return Array.isArray(list) ? list : [];
  }
  function saveListings(list) { writeJSON(K.listings, list); }

  /* ---------- Favorites ---------- */

  function getFavorites(uid) {
    var list = readJSON(K.fav(uid), []);
    return Array.isArray(list) ? list : [];
  }
  function saveFavorites(uid, list) { writeJSON(K.fav(uid), list); }

  /* ---------- Threads ---------- */

  function getThreads(uid) {
    var list = readJSON(K.threads(uid), []);
    return Array.isArray(list) ? list : [];
  }
  function saveThreads(uid, list) { writeJSON(K.threads(uid), list); }

  /* ---------- Misc ---------- */

  function addNewsletter(email) {
    var list = readJSON(K.newsletter, []);
    if (!Array.isArray(list)) list = [];
    if (list.indexOf(email) === -1) list.push(email);
    writeJSON(K.newsletter, list);
  }

  function addContact(entry) {
    var list = readJSON(K.contacts, []);
    if (!Array.isArray(list)) list = [];
    list.unshift(entry);
    writeJSON(K.contacts, list);
  }

  /* ---------- Demo seed ---------- */

  function seed() {
    if (get(K.seeded, null) === "yes") return;
    var now = Date.now();
    var day = 86400000;

    if (getUsers().length === 0) {
      saveUsers([
        {
          id: "u-demo",
          name: "Alex Morgan",
          email: "demo@aurum.ae",
          phone: "+971 50 123 4567",
          password: "demo1234",
          city: "dubai",
          bio: "Car enthusiast based in Dubai Marina.",
          avatar: "",
          createdAt: now - 210 * day
        }
      ]);
    }

    var demoListing = {
      id: "ul-demo-1",
      brand: "Mercedes-Benz",
      model: "C 200 AMG Line",
      year: 2022,
      price: 175000,
      mileage: 31000,
      transmission: "automatic",
      fuel: "petrol",
      engine: "2.0L Turbo",
      body: "sedan",
      condition: "used",
      color: "Polar White",
      location: "dubai",
      seller: { name: "Alex Morgan", type: "private", phone: "+971 50 123 4567", rating: 5, since: 2021 },
      images: [
        CAR_DATA.photo("1553440569-bcc63803a83d"),
        CAR_DATA.photo("1550355291-bbee04a92027"),
        CAR_DATA.photo("1590362891991-f776e747a588")
      ],
      features: ["leather", "sunroof", "cruise", "carplay", "keyless", "parking", "led", "alloy"],
      views: 214,
      ownerId: "u-demo",
      status: "active",
      listedAt: now - 5 * day,
      added: now - 5 * day
    };

    if (getListings().length === 0) saveListings([demoListing]);

    writeJSON(K.fav("u-demo"), ["v3", "v10"]);

    var threads = [
      {
        id: "th-1",
        vehicleId: "v1",
        sellerName: "Emirates Prestige Motors",
        sellerType: "dealer",
        updated: now - 2 * 3600000,
        unread: true,
        messages: [
          { from: "me", text: "Hello, is the S 500 still available?", time: now - 26 * 3600000 },
          { from: "seller", text: "Good morning! Yes, it is available and ready for viewing.", time: now - 24 * 3600000 },
          { from: "me", text: "Could I see it on Saturday morning?", time: now - 4 * 3600000 },
          { from: "seller", text: "Saturday at 10:00 works well. We're on Sheikh Zayed Road — I'll send the location pin.", time: now - 2 * 3600000 }
        ]
      },
      {
        id: "th-2",
        vehicleId: "v10",
        sellerName: "Emirates Prestige Motors",
        sellerType: "dealer",
        updated: now - 3 * day,
        unread: false,
        messages: [
          { from: "me", text: "Is the 911 Carrera S accident-free?", time: now - 4 * day },
          { from: "seller", text: "Completely accident-free with full Porsche service history. The inspection report is available on request.", time: now - 3 * day }
        ]
      }
    ];
    writeJSON(K.threads("u-demo"), threads);

    set(K.seeded, "yes");
  }

  window.Store = {
    keys: K,
    available: available,
    get: get,
    set: set,
    remove: rawRemove,
    readJSON: readJSON,
    writeJSON: writeJSON,
    getUsers: getUsers,
    saveUsers: saveUsers,
    findUserByEmail: findUserByEmail,
    findUserById: findUserById,
    addUser: addUser,
    updateUser: updateUser,
    getSession: getSession,
    setSession: setSession,
    getListings: getListings,
    saveListings: saveListings,
    getFavorites: getFavorites,
    saveFavorites: saveFavorites,
    getThreads: getThreads,
    saveThreads: saveThreads,
    addNewsletter: addNewsletter,
    addContact: addContact,
    seed: seed
  };
})();
