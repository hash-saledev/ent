/* ==========================================================
   data.js — catalog content
   ========================================================== */

const IMG = {
    cabinet1: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?q=80&w=1200&auto=format&fit=crop",
    cabinet2: "https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?q=80&w=1200&auto=format&fit=crop",
    cabinet3: "https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=1200&auto=format&fit=crop",
    cabinet4: "https://images.unsplash.com/photo-1617103996702-96ff29b1c467?q=80&w=1200&auto=format&fit=crop",
    shelf1: "https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?q=80&w=1200&auto=format&fit=crop",
    sofa1: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1200&auto=format&fit=crop",
    sofa2: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=1200&auto=format&fit=crop",
    sofa3: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=1200&auto=format&fit=crop",
    sofa4: "https://images.unsplash.com/photo-1567016432779-094069958ea5?q=80&w=1200&auto=format&fit=crop",
    chair1: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=1200&auto=format&fit=crop",
    chair2: "https://images.unsplash.com/photo-1611967164521-abae8fba4668?q=80&w=1200&auto=format&fit=crop",
    table1: "https://images.unsplash.com/photo-1604578762246-41134e37f9cc?q=80&w=1200&auto=format&fit=crop",
    table2: "https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=1200&auto=format&fit=crop",
    table3: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?q=80&w=1200&auto=format&fit=crop",
    interior1: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1600&auto=format&fit=crop",
    interior2: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1600&auto=format&fit=crop",
    interior3: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1600&auto=format&fit=crop",
    interior4: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1600&auto=format&fit=crop",
    interior5: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=1600&auto=format&fit=crop"
};

/* Inside each product: category keys match filter.checkbox values */
const PRODUCTS = [
    {
        id: "lloyd-cabinet-basso",
        name: "Lloyd Cabinet Basso",
        designer: "Jean-Marie Massaud",
        category: "storage",
        collection: "2024",
        material: "wood",
        price: 3900,
        featured: false,
        dims: "W 220 · D 45 · H 60 cm",
        images: [IMG.cabinet1, IMG.cabinet3, IMG.interior1],
        desc: {
            en: "A low wall-mounted cabinet with a continuous grain and hidden push-open doors. The floating line keeps the room calm and open.",
            ru: "Низкий подвесной шкаф с непрерывным рисунком дерева и скрытыми дверцами push-open. Парящая линия сохраняет комнату спокойной и открытой.",
            ar: "خزانة منخفضة معلقة على الحائط بعرق خشب متواصل وأبواب مخفية بنظام الضغط. الخط المعلّق يحافظ على هدوء الغرفة وانفتاحها."
        }
    },
    {
        id: "lloyd-cabinet-alto",
        name: "Lloyd Cabinet Alto",
        designer: "Jean-Marie Massaud",
        category: "storage",
        collection: "2024",
        material: "wood",
        price: 4500,
        featured: false,
        dims: "W 160 · D 45 · H 140 cm",
        images: [IMG.cabinet3, IMG.cabinet1, IMG.interior3],
        desc: {
            en: "A tall storage volume with open side shelving and soft-close compartments. Designed to stand alone in a hall or beside a window.",
            ru: "Высокий объём для хранения с открытыми полками по бокам и отделениями с доводчиком. Рассчитан на одиночное размещение в прихожей или у окна.",
            ar: "وحدة تخزين عالية مع رفوف جانبية مفتوحة وخزائن ذات إغلاق هادئ. صُممت لتقف منفردة في المدخل أو قرب النافذة."
        }
    },
    {
        id: "lloyd-libreria",
        name: "Lloyd Libreria",
        designer: "Jean-Marie Massaud",
        category: "storage",
        collection: "2023",
        material: "wood",
        price: 5200,
        featured: true,
        dims: "W 320 · D 38 · H 210 cm",
        images: [IMG.shelf1, IMG.interior3, IMG.cabinet1],
        desc: {
            en: "An open bookcase system built from slim oak uprights and adjustable shelves. Precise, airy and easy to extend across a wall.",
            ru: "Открытая стеллажная система из стройных дубовых стоек и регулируемых полок. Точная, лёгкая и легко продолжается вдоль стены.",
            ar: "نظام مكتبة مفتوح من دعامات بلوط نحيلة ورفوف قابلة للضبط. دقيق ومتنفس ويسهل تمديده على امتداد الحائط."
        }
    },
    {
        id: "blisscape-sofa",
        name: "Blisscape Sofa",
        designer: "Ludovica Serafini + Roberto Palomba",
        category: "sofas",
        collection: "2023",
        material: "fabric",
        price: 6900,
        featured: false,
        dims: "W 240 · D 105 · H 72 cm",
        images: [IMG.sofa2, IMG.sofa1, IMG.interior2],
        desc: {
            en: "A soft modular sofa with feather-filled cushions and deep seats. The rounded silhouette invites long evenings and quiet mornings.",
            ru: "Мягкий модульный диван с подушками из пуха и глубокими сиденьями. Округлый силуэт создан для долгих вечеров и тихих утр.",
            ar: "أريكة معيارية ناعمة بوسائد محشوة بالريش ومقاعد عميقة. الخطوط المستديرة تدعو إلى أمسيات طويلة وصباحات هادئة."
        }
    },
    {
        id: "vanity-fair-poltrona",
        name: "Vanity Fair XC Poltrona",
        designer: "Ivo Pannaggi",
        category: "armchairs",
        collection: "2023",
        material: "fabric",
        price: 3450,
        featured: true,
        dims: "W 92 · D 88 · H 74 cm",
        images: [IMG.chair1, IMG.chair2, IMG.interior1],
        desc: {
            en: "A reinterpretation of the 1930s icon: lower, wider and upholstered in a dense boucle. A single chair that anchors a whole room.",
            ru: "Переосмысление иконы 1930-х: ниже, шире и обита плотным букле. Одно кресло, которое держит всю комнату.",
            ar: "إعادة تفسير لأيقونة ثلاثينيات القرن الماضي: أخفض وأوسع ومبطنة بالبوكليه الكثيف. كرسي واحد يثبّت الغرفة بأكملها."
        }
    },
    {
        id: "zabriskie-cabinet",
        name: "Zabriskie Cabinet",
        designer: "Roberto Lazzaroni",
        category: "storage",
        collection: "2023",
        material: "wood",
        price: 4100,
        featured: false,
        dims: "W 180 · D 48 · H 82 cm",
        images: [IMG.cabinet4, IMG.cabinet3, IMG.interior5],
        desc: {
            en: "A low sideboard with a fluted front and brushed metal handles. Storage that reads as architecture rather than furniture.",
            ru: "Низкий комод с рифлёным фасадом и ручками из брашированного металла. Хранение, которое выглядит как архитектура, а не мебель.",
            ar: "خزانة منخفضة بواجهة مخددة ومقابض معدنية مصقولة. تخزين يبدو كعمارة لا كأثاث."
        }
    },
    {
        id: "mondrian-sofa",
        name: "Mondrian Sofa",
        designer: "Jean-Marie Massaud",
        category: "sofas",
        collection: "2024",
        material: "fabric",
        price: 7900,
        featured: true,
        dims: "W 280 · D 108 · H 70 cm",
        images: [IMG.sofa1, IMG.sofa4, IMG.interior2],
        desc: {
            en: "A low, architectural sofa with clean horizontal lines and firm support. Built for large rooms and long conversations.",
            ru: "Низкий архитектурный диван с чистыми горизонтальными линиями и упругой поддержкой. Для больших комнат и долгих разговоров.",
            ar: "أريكة منخفضة معمارية بخطوط أفقية نظيفة ودعم ثابت. مصممة للغرف الكبيرة والأحاديث الطويلة."
        }
    },
    {
        id: "kensington-armchair",
        name: "Kensington Armchair",
        designer: "Roberto Lazzaroni",
        category: "armchairs",
        collection: "2024",
        material: "leather",
        price: 2950,
        featured: false,
        dims: "W 78 · D 82 · H 76 cm",
        images: [IMG.chair2, IMG.chair1, IMG.interior4],
        desc: {
            en: "A compact reading chair in full-grain leather with a bentwood frame. It becomes more beautiful with every year of use.",
            ru: "Компактное кресло для чтения из цельной кожи с каркасом из гнутого дерева. С каждым годом становится красивее.",
            ar: "كرسي قراءة صغير من الجلد الكامل بإطار خشب منحني. يزداد جمالًا مع كل عام من الاستخدام."
        }
    },
    {
        id: "aspen-table",
        name: "Aspen Dining Table",
        designer: "Jean-Marie Massaud",
        category: "tables",
        collection: "2023",
        material: "wood",
        price: 6400,
        featured: true,
        dims: "L 240 · W 100 · H 75 cm",
        images: [IMG.table1, IMG.table2, IMG.interior5],
        desc: {
            en: "A solid ash dining table with a single tapered base and a hand-finished edge. Seats eight without crowding the room.",
            ru: "Обеденный стол из массива ясеня с единой сужающейся опорой и кромкой ручной обработки. Восемь мест без тесноты.",
            ar: "طاولة طعام من خشب الرماد الصلب بقاعدة واحدة متدرجة وحافة مشطبة يدويًا. تتسع لثمانية دون ازدحام."
        }
    },
    {
        id: "nexus-coffee-table",
        name: "Nexus Coffee Table",
        designer: "Ludovica Serafini + Roberto Palomba",
        category: "tables",
        collection: "2024",
        material: "marble",
        price: 2300,
        featured: false,
        dims: "L 130 · W 70 · H 34 cm",
        images: [IMG.table3, IMG.interior5, IMG.interior1],
        desc: {
            en: "Two offset stone slabs on a slim steel frame. A quiet centrepiece that plays with weight and light.",
            ru: "Две смещённые каменные плиты на тонком стальном каркасе. Тихий центр композиции, играющий с весом и светом.",
            ar: "بلاطتان حجريتان متزاحمتان على إطار فولاذي نحيل. قطعة مركزية هادئة تلعب بالوزن والضوء."
        }
    },
    {
        id: "arca-sofa",
        name: "Arca Sofa",
        designer: "Jean-Marie Massaud",
        category: "sofas",
        collection: "2022",
        material: "leather",
        price: 8600,
        featured: false,
        dims: "W 260 · D 100 · H 68 cm",
        images: [IMG.sofa3, IMG.sofa1, IMG.interior3],
        desc: {
            en: "A leather sofa with saddle-stitched seams and a low, generous seat. Leather that softens and darkens with time.",
            ru: "Кожаный диван с седельным швом и низким широким сиденьем. Кожа, которая со временем становится мягче и темнее.",
            ar: "أريكة جلدية بدرزات سرجية ومقعد منخفض واسع. جلد يلين ويغمق مع الوقت."
        }
    },
    {
        id: "orleans-sideboard",
        name: "Orleans Sideboard",
        designer: "Roberto Lazzaroni",
        category: "storage",
        collection: "2022",
        material: "wood",
        price: 3800,
        featured: false,
        dims: "W 210 · D 46 · H 76 cm",
        images: [IMG.cabinet4, IMG.cabinet3, IMG.interior2],
        desc: {
            en: "A sideboard with a walnut body, stone top and thin brass legs. Every detail is reduced to what is necessary.",
            ru: "Комод из ореха с каменной столешницей и тонкими латунными ножками. Каждая деталь сведена к необходимому.",
            ar: "خزانة جانبية من الجوز بسطح حجري وأرجل نحاسية رفيعة. كل تفصيل مختصر إلى ما هو ضروري."
        }
    }
];

const CATEGORIES = [
    { id: "sofas", image: IMG.sofa4 },
    { id: "armchairs", image: IMG.chair1 },
    { id: "tables", image: IMG.table2 },
    { id: "storage", image: IMG.cabinet4 }
];

const COLLECTIONS = ["2024", "2023", "2022"];
const MATERIALS = ["wood", "fabric", "leather", "marble"];
const DESIGNERS = [
    "Jean-Marie Massaud",
    "Roberto Lazzaroni",
    "Ivo Pannaggi",
    "Ludovica Serafini + Roberto Palomba"
];
