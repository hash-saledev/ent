/* AURUM Motors — sample vehicle catalogue
   In production this data would come from an API/database. */

(function () {
  "use strict";

  var CDN = "https://images.unsplash.com/photo-";
  function photo(id, w) {
    return CDN + id + "?auto=format&fit=crop&w=" + (w || 1200) + "&q=80";
  }

  var P = {
    porsche911: "1503376780353-7e6692767b70",
    bmwM: "1555215695-3004980ad54e",
    silver: "1552519507-da3b142c6e3d",
    mustang: "1494976388531-d1058494cdd8",
    road: "1502877338535-766e1452684a",
    sport1: "1542362567-b07e54358753",
    audi1: "1583121274602-3e2820c69888",
    white1: "1549317661-bd32c8ce0db2",
    suv1: "1533473359331-0135ef1b58bf",
    mercedes1: "1553440569-bcc63803a83d",
    cabin: "1563720223185-11003d516935",
    urban: "1493238792000-8113da705763",
    night: "1511919884226-fd3cad34687c",
    porsche2: "1503736334956-4c8f8e92946d",
    black1: "1519641471654-76ce0107ad1b",
    audi2: "1605559424843-9e4c228bf1c2",
    mercedes2: "1618843479313-40f8afb4b4d8",
    bmw2: "1617531653332-bd46c24f2068",
    range1: "1606664515524-ed2f786a0bd6",
    detail1: "1580273916550-e323be2ae537",
    interior: "1550355291-bbee04a92027",
    mustang2: "1580274455191-1c62238fa333",
    sedan1: "1590362891991-f776e747a588",
    lexus1: "1619767886558-efdc259cde1a",
    lexus2: "1614162692292-7ac56d7f7f1e",
    range2: "1603584173870-7f23fdae1b7a",
    tesla1: "1617469767053-d3b523a0b982",
    porsche3: "1544636331-e26879cd4d9b",
    mustang3: "1544829099-b9a0c07fad1a",
    suv2: "1502161254066-6c74afbf07aa",
    honda1: "1526726538690-5cbf956ae2fd"
  };

  var DAY = 86400000;
  var now = Date.now();

  function imgs(a, b, c) {
    return [photo(a), photo(b), photo(c)];
  }

  var sellers = {
    prestige: { name: "Emirates Prestige Motors", type: "dealer", phone: "+971 50 482 1170", rating: 4.9, since: 2014 },
    autohaus: { name: "Dubai Autohaus", type: "dealer", phone: "+971 50 771 9053", rating: 4.8, since: 2016 },
    creek: { name: "Creek Side Cars", type: "dealer", phone: "+971 55 320 6642", rating: 4.7, since: 2018 },
    capital: { name: "Capital Motors Abu Dhabi", type: "dealer", phone: "+971 50 918 4471", rating: 4.8, since: 2015 },
    gulf: { name: "Gulf Star Automobiles", type: "dealer", phone: "+971 52 640 3388", rating: 4.6, since: 2019 },
    ahmed: { name: "Ahmed Al Suwaidi", type: "private", phone: "+971 50 305 7712", rating: 4.9, since: 2021 },
    sarah: { name: "Sarah Mitchell", type: "private", phone: "+971 55 118 4409", rating: 4.8, since: 2022 },
    khalid: { name: "Khalid Al Hashimi", type: "private", phone: "+971 54 220 6614", rating: 4.7, since: 2020 }
  };

  var vehicles = [
    {
      id: "v1", brand: "Mercedes-Benz", model: "S 500 4MATIC", year: 2022, price: 395000, mileage: 28500,
      transmission: "automatic", fuel: "petrol", engine: "3.0L I6 Turbo", body: "sedan",
      condition: "certified", color: "Obsidian Black", location: "dubai",
      seller: sellers.prestige, images: imgs(P.mercedes1, P.mercedes2, P.cabin),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "androidauto", "keyless", "blindspot", "cooled", "burmester", "led", "gcc"],
      views: 1420, featured: true, luxury: true, verified: true, added: now - 3 * DAY
    },
    {
      id: "v2", brand: "Mercedes-Benz", model: "G 63 AMG", year: 2021, price: 725000, mileage: 41000,
      transmission: "automatic", fuel: "petrol", engine: "4.0L V8 Biturbo", body: "suv",
      condition: "used", color: "designo Mystic White", location: "dubai",
      seller: sellers.prestige, images: imgs(P.mercedes2, P.mercedes1, P.range2),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "keyless", "parking", "blindspot", "heated", "burmester", "alloy", "serviceHistory"],
      views: 2310, featured: true, luxury: true, verified: true, added: now - 6 * DAY
    },
    {
      id: "v3", brand: "BMW", model: "M4 Competition", year: 2023, price: 345000, mileage: 12400,
      transmission: "automatic", fuel: "petrol", engine: "3.0L I6 TwinPower", body: "coupe",
      condition: "certified", color: "Sao Paulo Yellow", location: "dubai",
      seller: sellers.autohaus, images: imgs(P.bmwM, P.bmw2, P.silver),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "androidauto", "keyless", "parking", "laneassist", "heated", "led", "alloy"],
      views: 1890, featured: true, verified: true, added: now - 1 * DAY
    },
    {
      id: "v4", brand: "BMW", model: "X5 xDrive40i", year: 2021, price: 235000, mileage: 55000,
      transmission: "automatic", fuel: "petrol", engine: "3.0L I6 Turbo", body: "suv",
      condition: "used", color: "Phytonic Blue", location: "abu-dhabi",
      seller: sellers.capital, images: imgs(P.bmw2, P.bmwM, P.range1),
      features: ["leather", "sunroof", "cruise", "carplay", "androidauto", "keyless", "parking", "blindspot", "heated", "led", "alloy", "serviceHistory"],
      views: 940, added: now - 9 * DAY
    },
    {
      id: "v5", brand: "Audi", model: "RS 6 Avant", year: 2022, price: 429000, mileage: 31200,
      transmission: "automatic", fuel: "petrol", engine: "4.0L V8 TFSI", body: "wagon",
      condition: "used", color: "Nardo Grey", location: "dubai",
      seller: sellers.creek, images: imgs(P.audi2, P.audi1, P.detail1),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "keyless", "parking", "laneassist", "heated", "burmester", "led", "adaptiveSuspension"],
      views: 1660, featured: true, verified: true, added: now - 4 * DAY
    },
    {
      id: "v6", brand: "Audi", model: "Q7 55 TFSI", year: 2022, price: 279000, mileage: 38900,
      transmission: "automatic", fuel: "petrol", engine: "3.0L V6 TFSI", body: "suv",
      condition: "certified", color: "Glacier White", location: "sharjah",
      seller: sellers.gulf, images: imgs(P.audi1, P.audi2, P.white1),
      features: ["leather", "sunroof", "cruise", "carplay", "androidauto", "keyless", "parking", "blindspot", "heated", "led", "alloy", "gcc"],
      views: 1120, added: now - 12 * DAY
    },
    {
      id: "v7", brand: "Toyota", model: "Land Cruiser VX-R", year: 2023, price: 439000, mileage: 19800,
      transmission: "automatic", fuel: "petrol", engine: "3.5L V6 Twin-Turbo", body: "suv",
      condition: "certified", color: "Pearl White", location: "dubai",
      seller: sellers.prestige, images: imgs(P.suv1, P.white1, P.sedan1),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "androidauto", "keyless", "parking", "cooled", "led", "alloy", "gcc"],
      views: 2750, featured: true, verified: true, added: now - 2 * DAY
    },
    {
      id: "v8", brand: "Toyota", model: "Camry GLE", year: 2022, price: 96500, mileage: 44000,
      transmission: "automatic", fuel: "hybrid", engine: "2.5L I4 Hybrid", body: "sedan",
      condition: "used", color: "Silver Metallic", location: "abu-dhabi",
      seller: sellers.capital, images: imgs(P.interior, P.suv1, P.sport1),
      features: ["leather", "cruise", "carplay", "androidauto", "keyless", "parking", "laneassist", "led", "alloy", "serviceHistory"],
      views: 780, added: now - 15 * DAY
    },
    {
      id: "v9", brand: "Lexus", model: "LX 600", year: 2023, price: 625000, mileage: 15600,
      transmission: "automatic", fuel: "petrol", engine: "3.5L V6 Twin-Turbo", body: "suv",
      condition: "certified", color: "Manganese Brown", location: "dubai",
      seller: sellers.autohaus, images: imgs(P.lexus1, P.lexus2, P.sedan1),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "keyless", "parking", "blindspot", "cooled", "burmester", "alloy", "gcc"],
      views: 1980, featured: true, luxury: true, verified: true, added: now - 5 * DAY
    },
    {
      id: "v10", brand: "Porsche", model: "911 Carrera S", year: 2022, price: 585000, mileage: 9800,
      transmission: "automatic", fuel: "petrol", engine: "3.0L Flat-6 Twin-Turbo", body: "sports",
      condition: "certified", color: "GT Silver", location: "dubai",
      seller: sellers.prestige, images: imgs(P.porsche911, P.porsche2, P.porsche3),
      features: ["leather", "cruise", "carplay", "keyless", "parking", "blindspot", "heated", "burmester", "led", "alloy", "adaptiveSuspension", "serviceHistory"],
      views: 3120, featured: true, luxury: true, verified: true, added: now - 1 * DAY
    },
    {
      id: "v11", brand: "Porsche", model: "Cayenne GTS", year: 2021, price: 395000, mileage: 36000,
      transmission: "automatic", fuel: "petrol", engine: "4.0L V8 Twin-Turbo", body: "suv",
      condition: "used", color: "Carmine Red", location: "dubai",
      seller: sellers.creek, images: imgs(P.porsche3, P.porsche911, P.porsche2),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "keyless", "parking", "laneassist", "heated", "burmester", "alloy", "adaptiveSuspension"],
      views: 1540, luxury: true, verified: true, added: now - 8 * DAY
    },
    {
      id: "v12", brand: "Nissan", model: "Patrol Platinum", year: 2022, price: 315000, mileage: 52000,
      transmission: "automatic", fuel: "petrol", engine: "4.0L V6", body: "suv",
      condition: "used", color: "Black Diamond", location: "al-ain",
      seller: sellers.ahmed, images: imgs(P.night, P.urban, P.suv2),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "keyless", "parking", "cooled", "led", "alloy", "gcc", "serviceHistory"],
      views: 860, added: now - 18 * DAY
    },
    {
      id: "v13", brand: "Honda", model: "Accord Touring", year: 2021, price: 118000, mileage: 61000,
      transmission: "automatic", fuel: "petrol", engine: "1.5L Turbo", body: "sedan",
      condition: "used", color: "Platinum White", location: "ajman",
      seller: sellers.sarah, images: imgs(P.honda1, P.interior, P.urban),
      features: ["leather", "sunroof", "cruise", "carplay", "androidauto", "keyless", "parking", "laneassist", "led", "alloy"],
      views: 610, added: now - 21 * DAY
    },
    {
      id: "v14", brand: "Volkswagen", model: "Golf GTI", year: 2022, price: 129000, mileage: 27300,
      transmission: "automatic", fuel: "petrol", engine: "2.0L Turbo", body: "hatchback",
      condition: "used", color: "Kings Red", location: "dubai",
      seller: sellers.gulf, images: imgs(P.sport1, P.road, P.detail1),
      features: ["leather", "sunroof", "cruise", "carplay", "androidauto", "keyless", "parking", "laneassist", "heated", "led", "alloy"],
      views: 990, added: now - 7 * DAY
    },
    {
      id: "v15", brand: "Hyundai", model: "Palisade Calligraphy", year: 2023, price: 189000, mileage: 22000,
      transmission: "automatic", fuel: "petrol", engine: "3.8L V6", body: "suv",
      condition: "certified", color: "Moonlight Blue", location: "sharjah",
      seller: sellers.gulf, images: imgs(P.audi1, P.audi2, P.cabin),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "androidauto", "keyless", "parking", "cooled", "blindspot", "led", "gcc"],
      views: 1230, added: now - 10 * DAY
    },
    {
      id: "v16", brand: "Kia", model: "Telluride GT-Line", year: 2022, price: 165000, mileage: 34500,
      transmission: "automatic", fuel: "petrol", engine: "3.8L V6", body: "suv",
      condition: "used", color: "Snow White Pearl", location: "abu-dhabi",
      seller: sellers.capital, images: imgs(P.black1, P.range1, P.suv2),
      features: ["leather", "sunroof", "cruise", "carplay", "androidauto", "keyless", "parking", "blindspot", "heated", "led", "alloy", "gcc"],
      views: 720, added: now - 14 * DAY
    },
    {
      id: "v17", brand: "Ford", model: "Mustang GT Premium", year: 2021, price: 225000, mileage: 33000,
      transmission: "automatic", fuel: "petrol", engine: "5.0L V8", body: "coupe",
      condition: "used", color: "Race Red", location: "dubai",
      seller: sellers.khalid, images: imgs(P.mustang, P.mustang2, P.mustang3),
      features: ["leather", "cruise", "carplay", "androidauto", "keyless", "parking", "heated", "cooled", "led", "alloy", "serviceHistory", "accidentFree"],
      views: 1730, featured: true, verified: true, added: now - 2 * DAY
    },
    {
      id: "v18", brand: "Land Rover", model: "Range Rover Vogue", year: 2022, price: 515000, mileage: 29000,
      transmission: "automatic", fuel: "petrol", engine: "3.0L I6 MHEV", body: "suv",
      condition: "certified", color: "Santorini Black", location: "dubai",
      seller: sellers.autohaus, images: imgs(P.range1, P.black1, P.range2),
      features: ["leather", "sunroof", "360camera", "cruise", "carplay", "keyless", "parking", "blindspot", "cooled", "burmester", "alloy", "adaptiveSuspension"],
      views: 2100, luxury: true, verified: true, added: now - 11 * DAY
    },
    {
      id: "v19", brand: "Tesla", model: "Model 3 Long Range", year: 2023, price: 159000, mileage: 18700,
      transmission: "automatic", fuel: "electric", engine: "Dual Motor AWD", body: "sedan",
      condition: "certified", color: "Pearl White", location: "dubai",
      seller: sellers.prestige, images: imgs(P.tesla1, P.road, P.sport1),
      features: ["leather", "sunroof", "360camera", "cruise", "keyless", "parking", "blindspot", "laneassist", "heated", "led", "alloy", "warranty"],
      views: 2470, featured: true, verified: true, added: now - 1 * DAY
    },
    {
      id: "v20", brand: "Tesla", model: "Model Y Performance", year: 2022, price: 189000, mileage: 26400,
      transmission: "automatic", fuel: "electric", engine: "Dual Motor AWD", body: "suv",
      condition: "used", color: "Midnight Silver", location: "abu-dhabi",
      seller: sellers.capital, images: imgs(P.tesla1, P.sport1, P.road),
      features: ["leather", "sunroof", "360camera", "cruise", "keyless", "parking", "blindspot", "laneassist", "heated", "led", "alloy", "warranty"],
      views: 1340, added: now - 13 * DAY
    },
    {
      id: "v21", brand: "Mercedes-Benz", model: "E 300", year: 2021, price: 205000, mileage: 47000,
      transmission: "automatic", fuel: "petrol", engine: "2.0L Turbo", body: "sedan",
      condition: "used", color: "Selenite Grey", location: "sharjah",
      seller: sellers.gulf, images: imgs(P.cabin, P.mercedes1, P.mercedes2),
      features: ["leather", "sunroof", "cruise", "carplay", "androidauto", "keyless", "parking", "blindspot", "heated", "led", "alloy", "serviceHistory"],
      views: 880, added: now - 19 * DAY
    },
    {
      id: "v22", brand: "BMW", model: "530i M Sport", year: 2020, price: 139000, mileage: 72000,
      transmission: "automatic", fuel: "petrol", engine: "2.0L Turbo", body: "sedan",
      condition: "used", color: "Alpine White", location: "dubai",
      seller: sellers.sarah, images: imgs(P.silver, P.bmwM, P.bmw2),
      features: ["leather", "sunroof", "cruise", "carplay", "androidauto", "keyless", "parking", "heated", "led", "alloy", "serviceHistory"],
      views: 690, added: now - 24 * DAY
    },
    {
      id: "v23", brand: "Audi", model: "A6 45 TFSI", year: 2021, price: 159000, mileage: 58000,
      transmission: "automatic", fuel: "petrol", engine: "2.0L Turbo", body: "sedan",
      condition: "used", color: "Mythos Black", location: "abu-dhabi",
      seller: sellers.capital, images: imgs(P.detail1, P.audi2, P.audi1),
      features: ["leather", "sunroof", "cruise", "carplay", "androidauto", "keyless", "parking", "laneassist", "heated", "led", "alloy", "gcc"],
      views: 760, added: now - 16 * DAY
    },
    {
      id: "v24", brand: "Toyota", model: "RAV4 Adventure", year: 2022, price: 139000, mileage: 39000,
      transmission: "automatic", fuel: "hybrid", engine: "2.5L I4 Hybrid", body: "suv",
      condition: "used", color: "Army Green", location: "ras-al-khaimah",
      seller: sellers.ahmed, images: imgs(P.white1, P.suv1, P.interior),
      features: ["leather", "sunroof", "cruise", "carplay", "androidauto", "keyless", "parking", "blindspot", "heated", "led", "alloy", "warranty"],
      views: 830, added: now - 20 * DAY
    }
  ];

  window.CAR_DATA = {
    vehicles: vehicles,
    photo: photo,
    heroImage: photo(P.porsche911, 1920),
    heroImageAlt: photo(P.mustang, 1920),
    aboutImage: photo(P.mercedes1, 1200),
    authImage: photo(P.porsche3, 1400),
    brands: [
      { name: "Mercedes-Benz", monogram: "MB" },
      { name: "BMW", monogram: "BMW" },
      { name: "Audi", monogram: "AUDI" },
      { name: "Toyota", monogram: "TOY" },
      { name: "Lexus", monogram: "LEX" },
      { name: "Porsche", monogram: "POR" },
      { name: "Nissan", monogram: "NIS" },
      { name: "Honda", monogram: "HON" },
      { name: "Volkswagen", monogram: "VW" },
      { name: "Hyundai", monogram: "HYU" },
      { name: "Kia", monogram: "KIA" },
      { name: "Ford", monogram: "FOR" },
      { name: "Land Rover", monogram: "LR" },
      { name: "Tesla", monogram: "TES" }
    ],
    categories: ["sedan", "suv", "coupe", "hatchback", "sports", "electric", "luxury"],
    fuels: ["petrol", "diesel", "hybrid", "electric", "pluginhybrid"],
    transmissions: ["automatic", "manual"],
    bodies: ["sedan", "suv", "coupe", "hatchback", "sports", "wagon"],
    conditions: ["used", "certified", "new"],
    locations: ["dubai", "abu-dhabi", "sharjah", "ajman", "ras-al-khaimah", "al-ain"],
    features: ["leather", "sunroof", "360camera", "cruise", "carplay", "androidauto", "keyless", "parking", "blindspot", "laneassist", "cooled", "heated", "burmester", "led", "alloy", "warranty", "serviceHistory", "accidentFree", "gcc", "adaptiveSuspension"],
    seller: sellers
  };
})();
