/**
 * Structured data for Салон-бутик Софии Шевцовой / S BEAUTY
 * Derived from CONTACTS.json, PRICE.json, ASSETS.json, and BRIEF_RU.md.
 */

window.SALON_DATA = {
  brand: {
    shortName: "S BEAUTY",
    fullName: "Салон-бутик Софии Шевцовой",
    foundedYear: 2023,
    city: "Ростов-на-Дону",
    address: "Ростов-на-Дону, ул. Шаумяна, 47В",
    shortAddress: "ул. Шаумяна, 47В",
    hoursLabel: "Ежедневно 09:00–19:00",
    openHour: 9,
    closeHour: 19,
    phoneRaw: "+79281704460",
    phoneDisplay: "+7 (928) 170-44-60",
    bookingUrl: "https://n1408120.yclients.com/",
    whatsappUrl: "https://wa.me/79281704460",
    telegramUrl: "https://t.me/salon_butik_sofii_shevcovoi",
    vkUrl: "https://vk.com/salonbutik.sofiishevtcovoi",
    boutique: {
      title: "Бутик одежды",
      url: "https://www.salonbutiksofiishevtcovoi.ru/shopbutik",
      phoneRaw: "+79895089913",
      phoneDisplay: "+7 (989) 508-99-13",
      note: "Наличие коллекций и условия доставки уточняются по телефону бутика."
    },
    maps: {
      yandex: "https://yandex.ru/maps/?text=" + encodeURIComponent("Ростов-на-Дону, ул. Шаумяна, 47В"),
      dgis: "https://2gis.ru/rostov/search/" + encodeURIComponent("ул. Шаумяна, 47В"),
      google: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Ростов-на-Дону, ул. Шаумяна, 47В")
    }
  },

  categories: [
    { id: "all", name: "Все услуги", short: "Все" },
    { id: "Волосы", name: "Волосы", short: "Волосы" },
    { id: "Маникюр", name: "Маникюр", short: "Маникюр" },
    { id: "Педикюр", name: "Педикюр", short: "Педикюр" },
    { id: "Макияж и брови", name: "Макияж и брови", short: "Макияж" },
    { id: "Массаж", name: "Массаж и LPG", short: "Массаж" },
    { id: "Уход за волосами", name: "Уход за волосами", short: "Уход" },
    { id: "Лазерная эпиляция", name: "Лазерная эпиляция", short: "Лазер" }
  ],

  /**
   * Price metadata semantics:
   * - min: numeric lower bound (null if price is on request)
   * - max: numeric upper bound (equals min for fixed prices, null for "от X" open-ended)
   * - isFrom: true when "от ..."
   * - isRange: true when "min–max"
   * - onRequest: true when price is confirmed on booking
   * - supportsQty: true for per-unit items such as nail design (1 ед.)
   */
  services: [
    // Волосы (окрашивание корней объединено из дублей прайса в «от 5 500 ₽»)
    { id: "hair-roots", category: "Волосы", name: "Окрашивание корней", priceLabel: "от 5 500 ₽", min: 5500, max: null, isFrom: true, popular: true },
    { id: "hair-single-tone", category: "Волосы", name: "Окрашивание в один тон", priceLabel: "8 500 ₽", min: 8500, max: 8500, popular: true },
    { id: "hair-highlights", category: "Волосы", name: "Мелирование", priceLabel: "от 5 000 ₽", min: 5000, max: null, isFrom: true },
    { id: "hair-complex-color", category: "Волосы", name: "Сложное окрашивание", priceLabel: "от 12 000 ₽", min: 12000, max: null, isFrom: true },
    { id: "hair-women-cut", category: "Волосы", name: "Стрижка женская", priceLabel: "2 500 ₽", min: 2500, max: 2500, popular: true },
    { id: "hair-men-cut", category: "Волосы", name: "Стрижка мужская", priceLabel: "1 200 ₽", min: 1200, max: 1200 },
    { id: "hair-clipper-cut", category: "Волосы", name: "Стрижка машинкой", priceLabel: "700 ₽", min: 700, max: 700 },
    { id: "hair-styling", category: "Волосы", name: "Укладка волос", priceLabel: "2 000 ₽", min: 2000, max: 2000, popular: true },
    { id: "hair-styling-hot", category: "Волосы", name: "Укладка + стайлинг + горячий инструмент", priceLabel: "4 000 ₽", min: 4000, max: 4000 },
    { id: "hair-bangs", category: "Волосы", name: "Стрижка чёлки", priceLabel: "800 ₽", min: 800, max: 800 },
    { id: "hair-kids-cut", category: "Волосы", name: "Детская стрижка", priceLabel: "1 000 ₽", min: 1000, max: 1000 },

    // Маникюр
    { id: "manicure-extension", category: "Маникюр", name: "Наращивание ногтей (моделирование)", priceLabel: "3 500 ₽", min: 3500, max: 3500 },
    { id: "manicure-classic", category: "Маникюр", name: "Обрезной маникюр без покрытия", priceLabel: "1 500 ₽", min: 1500, max: 1500 },
    { id: "manicure-hardware", category: "Маникюр", name: "Аппаратный маникюр без покрытия", priceLabel: "1 500 ₽", min: 1500, max: 1500, popular: true },
    { id: "manicure-hardware-spa", category: "Маникюр", name: "Аппаратный маникюр без покрытия – СПА", priceLabel: "1 800 ₽", min: 1800, max: 1800, popular: true },
    { id: "manicure-japanese", category: "Маникюр", name: "Японский маникюр", priceLabel: "1 500 ₽", min: 1500, max: 1500 },
    { id: "manicure-classic-spa", category: "Маникюр", name: "Обрезной маникюр без покрытия – СПА", priceLabel: "1 800 ₽", min: 1800, max: 1800 },
    { id: "manicure-paraffin", category: "Маникюр", name: "Парафинотерапия", priceLabel: "700 ₽", min: 700, max: 700 },
    { id: "manicure-men-classic", category: "Маникюр", name: "Мужской маникюр (обрезной)", priceLabel: "1 500 ₽", min: 1500, max: 1500 },
    { id: "manicure-men-hardware", category: "Маникюр", name: "Мужской маникюр аппаратный", priceLabel: "1 500 ₽", min: 1500, max: 1500 },
    { id: "manicure-design-unit", category: "Маникюр", name: "Дизайн ногтей (1 ед.)", priceLabel: "100 ₽", min: 100, max: 100, supportsQty: true, unitLabel: "ед." },
    { id: "manicure-french", category: "Маникюр", name: "Дизайн френч", priceLabel: "600 ₽", min: 600, max: 600 },
    { id: "manicure-gel-removal", category: "Маникюр", name: "Снятие геля (без последующей коррекции)", priceLabel: "500 ₽", min: 500, max: 500 },
    { id: "manicure-gel-strengthen", category: "Маникюр", name: "Укрепление ногтей. Гель", priceLabel: "1 100 ₽", min: 1100, max: 1100, popular: true },
    { id: "manicure-hand-massage", category: "Маникюр", name: "Массаж рук (7–10 мин) Nail мастер", priceLabel: "500 ₽", min: 500, max: 500 },
    { id: "manicure-dior-chanel", category: "Маникюр", name: "Покрытие лак Dior / Chanel", priceLabel: "500 ₽", min: 500, max: 500 },

    // Педикюр
    { id: "pedicure-classic", category: "Педикюр", name: "Обрезной педикюр без покрытия", priceLabel: "1 700 ₽", min: 1700, max: 1700 },
    { id: "pedicure-hardware", category: "Педикюр", name: "Аппаратный педикюр без покрытия", priceLabel: "1 700 ₽", min: 1700, max: 1700, popular: true },
    { id: "pedicure-men-hardware", category: "Педикюр", name: "Аппаратный мужской педикюр", priceLabel: "2 000 ₽", min: 2000, max: 2000 },
    { id: "pedicure-men-classic", category: "Педикюр", name: "Мужской педикюр обрезной", priceLabel: "2 000 ₽", min: 2000, max: 2000 },
    { id: "pedicure-design-unit", category: "Педикюр", name: "Дизайн ногтей (1 ед.)", priceLabel: "100 ₽", min: 100, max: 100, supportsQty: true, unitLabel: "ед." },
    { id: "pedicure-spa-mask", category: "Педикюр", name: "Спа-уход (маска)", priceLabel: "800 ₽", min: 800, max: 800 },
    { id: "pedicure-foot-massage", category: "Педикюр", name: "Массаж ног (7–10 мин) Nail мастер", priceLabel: "800 ₽", min: 800, max: 800 },
    { id: "pedicure-dior-chanel", category: "Педикюр", name: "Покрытие лак Dior / Chanel", priceLabel: "500 ₽", min: 500, max: 500 },
    { id: "pedicure-keratolytic", category: "Педикюр", name: "Маска кератолик", priceLabel: "500 ₽", min: 500, max: 500 },
    { id: "pedicure-foot-processing", category: "Педикюр", name: "Аппаратная обработка стопы", priceLabel: "500 ₽", min: 500, max: 500 },

    // Макияж и брови
    { id: "makeup-wedding", category: "Макияж и брови", name: "Свадебный макияж", priceLabel: "10 000 ₽", min: 10000, max: 10000 },
    { id: "makeup-wedding-trial", category: "Макияж и брови", name: "Репетиция свадебного макияжа", priceLabel: "5 000 ₽", min: 5000, max: 5000 },
    { id: "makeup-evening", category: "Макияж и брови", name: "Вечерний макияж", priceLabel: "от 4 000 ₽", min: 4000, max: null, isFrom: true, popular: true },
    { id: "makeup-day", category: "Макияж и брови", name: "Дневной макияж", priceLabel: "3 000 ₽", min: 3000, max: 3000 },
    { id: "makeup-creative", category: "Макияж и брови", name: "Креативный макияж", priceLabel: "5 000 ₽", min: 5000, max: 5000 },
    { id: "makeup-express", category: "Макияж и брови", name: "Экспресс макияж (лёгкий тон + освежающие румяна)", priceLabel: "1 800 ₽", min: 1800, max: 1800, popular: true },
    { id: "brows-shaping", category: "Макияж и брови", name: "Оформление бровей", priceLabel: "500–1 200 ₽", min: 500, max: 1200, isRange: true, popular: true },

    // Массаж
    { id: "massage-lpg-suit", category: "Массаж", name: "Костюм для массажа LPG", priceLabel: "1 000 ₽", min: 1000, max: 1000 },
    { id: "massage-lpg-face", category: "Массаж", name: "LPG массаж лица", priceLabel: "1 500 ₽", min: 1500, max: 1500, popular: true },
    { id: "massage-lpg-body", category: "Массаж", name: "LPG массаж тела", priceLabel: "1 800 ₽", min: 1800, max: 1800, popular: true },
    { id: "massage-lpg-course", category: "Массаж", name: "Полный комплекс (10 процедур)", priceLabel: "15 000 ₽", min: 15000, max: 15000 },
    { id: "massage-face-manual", category: "Массаж", name: "Ручной массаж лица", priceLabel: "1 500 ₽", min: 1500, max: 1500 },
    { id: "massage-body-full", category: "Массаж", name: "Общий массаж тела", priceLabel: "2 500 ₽", min: 2500, max: 2500 },
    { id: "massage-neck", category: "Массаж", name: "Шейно-воротниковая зона", priceLabel: "1 000 ₽", min: 1000, max: 1000 },
    { id: "massage-back", category: "Массаж", name: "Массаж спины", priceLabel: "2 000 ₽", min: 2000, max: 2000 },

    // Уход за волосами
    { id: "care-ampoules", category: "Уход за волосами", name: "Уход в ампулах (капсулах)", priceLabel: "2 000 ₽", min: 2000, max: 2000 },
    { id: "care-balman", category: "Уход за волосами", name: "Базовый уход от Balman", priceLabel: "2 000 ₽", min: 2000, max: 2000 },
    { id: "care-pk-base", category: "Уход за волосами", name: "Базовый уход PHILIP KINGSLEY", priceLabel: "2 500 ₽", min: 2500, max: 2500 },
    { id: "care-pk-peeling", category: "Уход за волосами", name: "Уход PHILIP KINGSLEY + пилинг", priceLabel: "4 000 ₽", min: 4000, max: 4000 },
    { id: "care-hadat-multi", category: "Уход за волосами", name: "Многоступенчатый уход от Hadat", priceLabel: "6 500 ₽", min: 6500, max: 6500, popular: true },
    { id: "care-hadat-base", category: "Уход за волосами", name: "Базовый уход от Hadat", priceLabel: "2 000 ₽", min: 2000, max: 2000 },

    // Лазерная эпиляция (упомянута на сайте, цена уточняется при записи)
    { id: "laser-consult", category: "Лазерная эпиляция", name: "Лазерная эпиляция (зона уточняется при записи)", priceLabel: "По запросу", min: null, max: null, onRequest: true }
  ],

  presets: [
    {
      id: "preset-hair-style",
      title: "Стрижка + Укладка",
      subtitle: "Стрижка женская и укладка волос",
      serviceIds: ["hair-women-cut", "hair-styling"]
    },
    {
      id: "preset-nail-duo",
      title: "Маникюр + Педикюр",
      subtitle: "Аппаратный маникюр СПА и аппаратный педикюр",
      serviceIds: ["manicure-hardware-spa", "pedicure-hardware"]
    },
    {
      id: "preset-color-care",
      title: "Цвет + Уход Hadat",
      subtitle: "Окрашивание в один тон и базовый уход от Hadat",
      serviceIds: ["hair-single-tone", "care-hadat-base"]
    },
    {
      id: "preset-evening-look",
      title: "Образ на выход",
      subtitle: "Вечерний макияж, оформление бровей и укладка",
      serviceIds: ["makeup-evening", "brows-shaping", "hair-styling"]
    },
    {
      id: "preset-lpg-start",
      title: "Первый визит LPG",
      subtitle: "Костюм для массажа LPG и LPG массаж тела",
      serviceIds: ["massage-lpg-suit", "massage-lpg-body"]
    }
  ],

  gallery: [
    {
      src: "assets/interior-entrance.jpg",
      alt: "Входная арка и зона ресепшн салона-бутика Софии Шевцовой",
      tag: "Ресепшн и витрина",
      caption: "Зона встречи гостей и витрина домашнего ухода"
    },
    {
      src: "assets/interior-styling.jpg",
      alt: "Зал стилистов с арочным зеркалом в салоне Софии Шевцовой",
      tag: "Зал стилистов",
      caption: "Рабочее пространство для стрижек, окрашивания и укладок"
    },
    {
      src: "assets/hair-cosmetics.png",
      alt: "Косметика для ухода за волосами в салоне красоты",
      tag: "Косметика",
      caption: "Средства для укладок и ухода, включая TIGI Bed Head, Hadat, Philip Kingsley и Balman"
    },
    {
      src: "assets/nail-display.png",
      alt: "Палитра и средства для маникюра и педикюра на стеклянных полках",
      tag: "Ногтевой сервис",
      caption: "Палитра покрытий и средств для маникюра и педикюра"
    }
  ]
};
