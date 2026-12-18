const pair = (en, ar) => ({ en, ar });

const studies = {
  farahna: {
    title: pair("Farahna", "فرحنا"),
    kicker: pair("Live product · Wedding-booking platform for Palestine", "منتج حي · منصة حجز خدمات الأفراح في فلسطين"),
    summary: pair(
      "Couples in Palestine find a hall, a photo studio or a salon, hold the date while they pay the deposit, and design their digital invitation, all in one bilingual product that is live today.",
      "يجد العروسان في فلسطين القاعة أو استديو التصوير أو الصالون، ويُحجز لهما التاريخ ريثما يدفعان العربون، ثم يصمّمان دعوتهما الرقمية، في منتج واحد ثنائي اللغة يعمل الآن."
    ),
    role: pair("Full-stack development", "تطوير Full-Stack"),
    status: pair("Live and open to the public", "منصة حية ومتاحة للجميع"),
    image: "../../media/case-heroes/farahna",
    imageAr: "../../media/case-heroes/farahna-ar",
    phone: pair("../../media/case-screens/farahna-phone.webp", "../../media/case-screens/farahna-phone-ar.webp"),
    gallery: [
      ["../../media/case-screens/farahna-invitation-studio.webp", pair("Invitation studio: pick a template, fill it in, watch the card change", "استوديو الدعوات: اختر القالب واملأ البيانات وشاهد البطاقة تتغيّر")],
      ["../../media/case-screens/farahna-invitation-templates.webp", pair("Twelve print-ready invitation templates", "اثنا عشر قالب دعوة جاهزًا للطباعة")],
      ["../../media/case-screens/farahna-dark-mode.webp", pair("The same home page in dark mode", "الصفحة الرئيسية نفسها في الوضع الداكن")],
      ["https://www.farahna-gaza.com/invite/demo", pair("Design an invitation yourself, no account needed", "صمّم دعوة بنفسك دون حساب")]
    ],
    live: "https://www.farahna-gaza.com/",
    problem: pair(
      "Booking a wedding in Palestine means phone calls, visits and a date kept on paper. Two families can be promised the same evening, deposits move by local transfer with no record, and nobody knows whether the hall has power or water until they ask.",
      "حجز العرس في فلسطين يعني اتصالات وزيارات وتاريخًا مكتوبًا على ورق. قد تُوعَد عائلتان بالليلة نفسها، وينتقل العربون بتحويل محلي دون سجل، ولا يعرف أحد إن كانت القاعة فيها كهرباء أو ماء قبل أن يسأل."
    ),
    roleText: pair(
      "I worked across the whole product: the booking and deposit flow, the invitation studio, the customer and provider dashboards, the browser tests and the deployment.",
      "عملت على المنتج كاملًا: مسار الحجز والعربون، واستوديو الدعوات، ولوحات العميل ومزوّد الخدمة، واختبارات المتصفح، والنشر."
    ),
    race: {
      title: pair("Two families. One date.", "عائلتان، وتاريخ واحد."),
      text: pair(
        "The hardest rule in Farahna: a hall can be given away once. Make both families book at the same moment and see what each of them is told.",
        "أصعب قاعدة في فرحنا: القاعة تُحجز مرة واحدة فقط في اليوم. اجعل العائلتين تحجزان في اللحظة نفسها، وشاهد ما يظهر لكل واحدة."
      ),
      day: pair(["Friday", "18", "June"], ["الجمعة", "18", "حزيران"]),
      couples: pair(["Sara and Ali", "Huda and Omar"], ["سارة وعلي", "هدى وعمر"]),
      words: {
        en: {
          status: { free: "Available", held: "On hold", review: "Being confirmed", booked: "Booked" },
          won: {
            held: "The date is yours for 30 minutes while you pay the deposit.",
            review: "Receipt received. Your transfer is being matched.",
            booked: "Confirmed. Your QR ticket is ready."
          },
          lost: {
            held: "This date is on hold right now. Choose another date.",
            review: "This date is being confirmed. Choose another date.",
            booked: "This date is booked. Choose another date."
          },
          idle: "Looking at this date.",
          note: {
            free: "Nobody holds the date. The first request to reach the database takes it.",
            both: "Both requests arrived together. The database accepted one and refused the other.",
            held: "One request reached the database first, so the date is locked for that family.",
            review: "The hold no longer runs out. A person checks the transfer before anything is confirmed.",
            booked: "One date, one booking. The other family was told why, and can pick another day.",
            expired: "No deposit in 30 minutes, so the date opened again for everyone."
          },
          book: "Book this date", both: "Both book at once", pay: "Send the deposit",
          wait: "Let 30 minutes pass", confirm: "Match the transfer", reset: "Start over"
        },
        ar: {
          status: { free: "متاح", held: "قيد الحجز", review: "قيد التأكيد", booked: "محجوز" },
          won: {
            held: "التاريخ لكما 30 دقيقة ريثما تدفعان العربون.",
            review: "وصل الإيصال، والتحويل قيد المطابقة.",
            booked: "تأكّد الحجز، وتذكرة QR جاهزة."
          },
          lost: {
            held: "هذا التاريخ قيد الحجز الآن. اختارا تاريخًا آخر.",
            review: "هذا التاريخ قيد التأكيد. اختارا تاريخًا آخر.",
            booked: "هذا التاريخ محجوز. اختارا تاريخًا آخر."
          },
          idle: "ينظران إلى هذا التاريخ.",
          note: {
            free: "لا أحد يحجز التاريخ بعد. أول طلب يصل إلى قاعدة البيانات يأخذه.",
            both: "وصل الطلبان معًا. قبلت قاعدة البيانات واحدًا ورفضت الآخر.",
            held: "وصل طلب واحد أولًا، فقُفل التاريخ لتلك العائلة.",
            review: "لم تعد المهلة تنتهي. يراجع شخص التحويل قبل أي تأكيد.",
            booked: "تاريخ واحد لحجز واحد. عرفت العائلة الأخرى السبب، ويمكنها اختيار يوم آخر.",
            expired: "مرّت 30 دقيقة دون عربون، فعاد التاريخ متاحًا للجميع."
          },
          book: "احجزا هذا التاريخ", both: "العائلتان تحجزان معًا", pay: "إرسال العربون",
          wait: "مرور 30 دقيقة", confirm: "مطابقة التحويل", reset: "البدء من جديد"
        }
      },
      disclaimer: pair(
        "An illustration of the rule, with made-up names. It is not connected to Farahna.",
        "محاكاة توضيحية للقاعدة بأسماء غير حقيقية، وغير متصلة بفرحنا."
      )
    },
    stack: [
      ["Next.js 16 + React 19", pair("Fast Arabic-first pages, with the whole interface available in English.", "صفحات سريعة بالعربية أولًا، والواجهة كاملة متاحة بالإنجليزية.")],
      ["TypeScript + Tailwind CSS 4", pair("Mistakes caught before they ship, and one set of styles for both languages and dark mode.", "أخطاء تُكتشف قبل النشر، وتنسيق واحد للغتين والوضع الداكن.")],
      ["Laravel 13 + PHP 8.4", pair("Every rule about who may book, pay or approve lives on the server.", "كل قاعدة تحدد من يحجز أو يدفع أو يوافق موجودة على الخادم.")],
      ["PostgreSQL", pair("The database itself settles a race over a date, so two requests can never both win.", "قاعدة البيانات نفسها تحسم التزاحم على التاريخ، فلا يمكن أن يُقبل طلبان معًا.")],
      ["Redis", pair("Carries the queued work, so nobody waits on an email or a reminder.", "يحمل المهام المؤجلة، فلا ينتظر أحد إرسال بريد أو تذكير.")],
      ["PHPUnit + Vitest + Playwright", pair("The server rules, the interface, and whole journeys in a real browser, each with its own tests.", "لقواعد الخادم والواجهة والرحلات الكاملة بمتصفح حقيقي اختباراتها الخاصة.")],
      ["Docker + GitHub Actions", pair("The app ships in containers, and every change is checked before it can be deployed.", "يُنشر التطبيق في حاويات، ويُفحص كل تعديل قبل أن يُسمح بنشره.")]
    ],
    architecture: [
      [pair("Interface", "الواجهة"), pair("Search, booking, invitations and the dashboards", "بحث وحجز ودعوات ولوحات تحكم")],
      [pair("API", "الخادم"), pair("Accounts, permissions and booking rules", "الحسابات والصلاحيات وقواعد الحجز")],
      [pair("Data", "البيانات"), pair("Dates, deposits and invitations", "التواريخ والعربون والدعوات")],
      [pair("Background work", "مهام الخلفية"), pair("Releasing unpaid dates, reminders, nightly backups", "تحرير التواريخ غير المدفوعة والتذكيرات والنسخ الليلي")]
    ],
    challenges: [
      [pair("Deposits without a card gateway", "عربون دون بوابة بطاقات"), pair("Families pay through Jawwal Pay, PalPay or Bank of Palestine and upload the receipt. A person matches the transfer before the booking is confirmed, and one transfer cannot pay for two bookings.", "تدفع العائلات عبر جوال باي أو بال باي أو بنك فلسطين وترفع الإيصال. يطابق شخص التحويل قبل تأكيد الحجز، ولا يمكن لتحويل واحد أن يدفع حجزين.")],
      [pair("Weak internet, real power cuts", "إنترنت ضعيف وانقطاع كهرباء"), pair("The site installs like an app and keeps visited pages available offline. Every hall states its power, water and cooling before anyone books.", "يُثبَّت الموقع كتطبيق ويُبقي الصفحات التي زرتها متاحة دون اتصال. وتعرض كل قاعة مصدر الكهرباء والماء والتكييف قبل الحجز.")],
      [pair("Trust between strangers", "الثقة بين غرباء"), pair("Providers are verified before they are listed. Families message them inside Farahna, so nobody has to share a phone number.", "يجري توثيق المزوّدين قبل ظهورهم. وتراسلهم العائلات من داخل فرحنا، فلا يضطر أحد إلى مشاركة رقمه.")]
    ],
    evidence: [["722", pair("automated tests", "اختبار آلي")], ["114", pair("of them in a real browser", "منها بمتصفح حقيقي")], ["12", pair("invitation templates", "قالب دعوة")], ["2", pair("languages", "لغتان")]],
    quality: [
      pair("The test count comes from the last green build: 321 API tests, 287 interface tests and 114 browser tests.", "العدد من آخر بناء ناجح: 321 اختبارًا للخادم و287 للواجهة و114 بالمتصفح."),
      pair("A version whose checks are not green is refused at deployment, and a release that fails to start rolls back on its own.", "يُرفض نشر أي نسخة لم تنجح فحوصها، وإن لم تعمل النسخة الجديدة يعود الموقع للسابقة تلقائيًا."),
      pair("Every night the database is backed up, then restored into a spare copy to prove the backup works.", "تُنسخ قاعدة البيانات كل ليلة، ثم تُستعاد في نسخة جانبية لإثبات أن النسخة صالحة.")
    ],
    demos: []
  },
  smartstay: {
    title: "SmartStay AI Palestine",
    kicker: pair("Graduation project · Full-stack marketplace", "مشروع تخرج · منصة Full-Stack"),
    summary: pair(
      "A bilingual accommodation marketplace built around Palestinian stays, with separate customer, property-owner, and administrator journeys and a database-level answer to double booking.",
      "منصة ثنائية اللغة لحجز أماكن الإقامة الفلسطينية، بمسارات مستقلة للعميل ومالك العقار والإدارة، وحل على مستوى قاعدة البيانات لمنع الحجز المزدوج."
    ),
    role: pair("Full-stack developer within the graduation-project team", "مطوّر Full-Stack ضمن فريق مشروع التخرج"),
    team: pair("Team graduation project", "مشروع تخرج جماعي"),
    status: pair("Public full-stack deployment", "نسخة Full-Stack عامة"),
    image: "../../media/case-heroes/smartstay",
    gallery: [
      ["../../media/case-screens/smartstay-owner-dashboard.webp", pair("Property-owner dashboard", "لوحة مالك العقار")],
      ["../../media/case-screens/smartstay-admin-dashboard.webp", pair("Administration dashboard", "لوحة الإدارة")]
    ],
    live: "https://smartstay-palestine.kareemswidan11.workers.dev/",
    problem: pair(
      "Local accommodation discovery is fragmented across social pages and messages. Guests cannot reliably verify availability, while hosts need professional listings, inventory control, and a clear approval workflow.",
      "البحث عن أماكن الإقامة المحلية موزّع بين صفحات ورسائل متفرقة؛ لا يستطيع الضيف التأكد من التوفر بسهولة، ويحتاج المالك إلى إعلانات احترافية وتحكم بالمواعيد ومسار اعتماد واضح."
    ),
    roleText: pair(
      "I contributed across the product stack: bilingual responsive interfaces, customer and owner flows, server routes, relational data, secure sessions, and booking-conflict protection. The portfolio describes the work as a team project and does not claim sole authorship.",
      "ساهمت عبر طبقات المنتج: واجهات متجاوبة ثنائية اللغة، ومسارات العميل والمالك، وواجهات الخادم، والبيانات العلائقية، والجلسات الآمنة، ومنع تعارض الحجوزات. وتوضح صفحة العرض أنه مشروع جماعي ولا تنسب العمل كاملًا لشخص واحد."
    ),
    stack: [
      ["Next.js + TypeScript", pair("One typed codebase for public pages, dashboards, and route handlers.", "قاعدة كود واحدة ومكتوبة الأنواع للصفحات واللوحات وواجهات الخادم.")],
      ["Cloudflare D1 + Drizzle", pair("Relational ownership and booking data with explicit schema and migrations.", "بيانات علائقية للملكية والحجوزات مع مخطط وترحيلات واضحة.")],
      ["Cloudflare Workers", pair("The complete Next.js application runs publicly at the edge with its server routes and role-aware workflows.", "يعمل تطبيق Next.js الكامل علنًا على الحافة مع مسارات الخادم وتدفقات الصلاحيات حسب الدور.")],
      ["Local AI", pair("Useful trip-planning assistance without making the core booking flow depend on a paid API.", "مساعدة مفيدة في تخطيط الرحلة دون ربط الحجز الأساسي بواجهة مدفوعة.")]
    ],
    architecture: [
      [pair("Interface", "الواجهة"), pair("Bilingual pages and role dashboards", "صفحات ثنائية اللغة ولوحات حسب الدور")],
      [pair("API", "الخادم"), pair("Auth, properties, uploads, bookings", "الحسابات والعقارات والرفع والحجوزات")],
      [pair("Data", "البيانات"), pair("D1 relational model and unique slots", "نموذج D1 وقيود المواعيد الفريدة")],
      [pair("Storage", "التخزين"), pair("D1-backed property media", "صور العقارات محفوظة عبر D1")]
    ],
    challenges: [
      [pair("Double booking", "الحجز المزدوج"), pair("Availability checks alone can race. Each booked time becomes a unique database slot; a collision returns HTTP 409 and the incomplete booking is removed.", "فحص التوفر وحده قد يتعارض مع طلب متزامن. لذلك يصبح كل وقت محجوز سجلًا فريدًا في قاعدة البيانات؛ وعند التصادم يعاد 409 ويحذف الحجز غير المكتمل.")],
      [pair("Three user roles", "ثلاثة أدوار"), pair("Customer, owner, and admin queries are scoped on the server, including ownership checks before property changes.", "يتم تقييد استعلامات العميل والمالك والإدارة على الخادم، مع فحص ملكية العقار قبل أي تعديل.")],
      [pair("Arabic and English", "العربية والإنجليزية"), pair("Language and direction switch together, including navigation, forms, dashboards, and mobile layouts.", "تتغير اللغة واتجاه الصفحة معًا في التنقل والنماذج واللوحات وتصميم الهاتف.")]
    ],
    evidence: [["4", pair("automated suites", "مجموعات اختبار")], ["66", pair("product screenshots", "صورة للمنتج")], ["3", pair("role portals", "بوابات أدوار")], ["CI", pair("build verified", "بناء متحقق")]],
    quality: [
      pair("GitHub Actions runs lint, production build, and automated tests.", "يقوم GitHub Actions بتشغيل الفحص والبناء واختبارات المشروع."),
      pair("Docker provides a reproducible local environment; deployment bindings stay outside source control.", "يوفر Docker بيئة محلية قابلة للتكرار وتبقى إعدادات النشر السرية خارج الكود."),
      pair("Architecture and authorization documents explain the schema, sessions, roles, uploads, and booking constraints.", "يوضح توثيق المعمارية والصلاحيات المخطط والجلسات والأدوار والرفع وقيود الحجز.")
    ],
    demos: [
      ["Guest", "guest@smartstay.ps", "Guest123!"],
      ["Owner", "owner@smartstay.ps", "Owner123!"],
      ["Admin", "admin@smartstay.ps", "Admin123!"]
    ]
  },
  velora: {
    title: "Velora Mobility",
    kicker: pair("Individual project · Multi-role mobility marketplace", "مشروع فردي · منصة خدمات مركبات متعددة الأدوار"),
    summary: pair(
      "A full-stack marketplace connecting drivers with stations, car washes, service businesses, and an inventory-aware E-Mart through customer, owner, and administrator portals.",
      "منصة Full-Stack تربط السائقين بالمحطات ومغاسل السيارات ومراكز الخدمة ومتجر يعتمد على المخزون، من خلال بوابات للعميل والمالك والإدارة."
    ),
    role: pair("Product design and full-stack development", "تصميم المنتج وتطوير Full-Stack"),
    team: pair("Individual project", "مشروع فردي"),
    status: pair("Original UI + public backend lab", "التصميم الأصلي + Backend عام"),
    image: "../../media/case-heroes/velora",
    gallery: [
      ["../../media/case-screens/velora-customer-portal.webp", pair("Customer portal", "بوابة العميل")],
      ["../../media/case-screens/velora-admin-dashboard.webp", pair("Platform administration", "إدارة المنصة")]
    ],
    live: "https://velora-mobility.kareemswidan11.workers.dev",
    problem: pair(
      "Mobility services are usually split across maps, calls, store visits, and disconnected booking tools. The product needed one discovery and operations layer without losing ownership boundaries.",
      "غالبًا ما تكون خدمات المركبات موزعة بين الخرائط والاتصالات وزيارات المتجر وأنظمة حجز منفصلة. احتاج المنتج إلى طبقة موحدة للاكتشاف والتشغيل مع الحفاظ على حدود ملكية كل نشاط."
    ),
    roleText: pair(
      "I designed and implemented the customer experience, business onboarding, owner operations, administration, reservations, store checkout, data model, security controls, and automated verification.",
      "صممت ونفذت تجربة العميل، وانضمام الأنشطة، وعمليات المالك، والإدارة، والحجوزات، وطلبات المتجر، ونموذج البيانات، وضوابط الأمان، والتحقق الآلي."
    ),
    stack: [
      ["Next.js + React", pair("Server rendering and interactive portals in one product.", "عرض من الخادم وبوابات تفاعلية في منتج واحد.")],
      ["TypeScript", pair("Shared types reduce mistakes across forms, APIs, and dashboards.", "أنواع مشتركة تقلل الأخطاء بين النماذج وواجهات الخادم واللوحات.")],
      ["MySQL + Prisma", pair("Relational ownership, reservations, inventory, audit logs, and transactions.", "ملكية علائقية وحجوزات ومخزون وسجل تدقيق ومعاملات.")],
      ["JWT session cookie", pair("Short-lived role-bearing session stored in an HttpOnly cookie.", "جلسة محددة المدة تحمل الدور داخل Cookie غير متاح لـJavaScript.")]
    ],
    architecture: [
      [pair("Experience", "التجربة"), pair("Discovery, booking, store, portals", "اكتشاف وحجز ومتجر وبوابات")],
      [pair("API", "الخادم"), pair("Validated and rate-limited mutations", "عمليات متحققة ومحدودة المعدل")],
      [pair("Domain", "النطاق"), pair("Role and ownership rules", "قواعد الدور والملكية")],
      [pair("Database", "قاعدة البيانات"), pair("Prisma transactions on MySQL", "معاملات Prisma على MySQL")]
    ],
    challenges: [
      [pair("Timezone-aware booking", "حجز يراعي المنطقة الزمنية"), pair("The API evaluates branch hours in the station timezone and blocks active reservations inside the conflict window.", "تقيّم الواجهة ساعات الفرع حسب منطقته الزمنية وتمنع الحجوزات النشطة داخل نافذة التعارض.")],
      [pair("Safe inventory", "مخزون آمن"), pair("Checkout decrements stock conditionally inside one transaction, so concurrent orders cannot silently oversell.", "يتم خصم المخزون بشرط داخل معاملة واحدة حتى لا تتجاوز الطلبات المتزامنة الكمية المتاحة.")],
      [pair("Ownership", "الملكية"), pair("Owner mutations query by both resource ID and authenticated owner ID; admin and customer routes require exact roles.", "تبحث عمليات المالك برقم المورد ورقم المالك المسجل معًا، وتتطلب مسارات الإدارة والعميل الدور الصحيح.")]
    ],
    evidence: [["6", pair("automated tests", "اختبارات آلية")], ["10", pair("documented screens", "شاشات موثقة")], ["3", pair("role portals", "بوابات أدوار")], ["Docker", pair("one-command stack", "تشغيل كامل")]],
    quality: [
      pair("CI runs the security tests and a production Next.js build.", "يشغّل CI اختبارات الأمان وبناء Next.js للإنتاج."),
      pair("Docker Compose starts MySQL, applies the Prisma schema, seeds demo users, and launches the app.", "يشغّل Docker Compose قاعدة MySQL ويطبق المخطط ويضيف حسابات التجربة ثم يبدأ التطبيق."),
      pair("Security tests inspect password hashing, cookie flags, ownership scopes, booking conflicts, and inventory transactions.", "تفحص اختبارات الأمان تشفير كلمات المرور وخصائص Cookie والملكية وتعارض الحجز ومعاملات المخزون.")
    ],
    demos: [
      ["Customer", "customer@velora.demo", "CustomerDemo2026!"],
      ["Business owner", "owner@velora.demo", "OwnerDemo2026!"],
      ["Admin", "admin@velora.energy", "VeloraAdmin2026!"]
    ]
  },
  nexora: {
    title: "Nexora",
    kicker: pair("Individual project · Laravel digital marketplace", "مشروع فردي · متجر رقمي بـLaravel"),
    summary: pair(
      "A complete bilingual digital-products storefront with catalogue, product pages, cart, transactional guest checkout, signed confirmation links, order tracking, and a privacy-first local matcher.",
      "متجر كامل ثنائي اللغة للمنتجات الرقمية، يضم الكتالوج وصفحات المنتجات والسلة ودفعًا تجريبيًا بمعاملة واحدة وروابط تأكيد موقعة وتتبع الطلب ومساعدًا محليًا يحترم الخصوصية."
    ),
    role: pair("Product design and full-stack development", "تصميم المنتج وتطوير Full-Stack"),
    team: pair("Individual project", "مشروع فردي"),
    status: pair("Live interactive edition", "نسخة تفاعلية حية"),
    image: "../../media/case-heroes/nexora",
    gallery: [
      ["../../media/case-screens/nexora-product-details.webp", pair("Product details", "تفاصيل المنتج")],
      ["../../media/case-screens/nexora-guest-checkout.webp", pair("Guest checkout", "الدفع كزائر")],
      ["https://kareemswidan.github.io/nexora-laravel/", pair("See the Laravel edition, page by page", "شاهد نسخة Laravel صفحة بصفحة")]
    ],
    live: "https://kareem-product-suite.kareemswidan11.workers.dev/nexora",
    problem: pair(
      "The goal was to prove an end-to-end marketplace flow, not a landing-page mockup: visitors must discover a product, keep a cart, complete checkout, receive an order number, and retrieve the same order safely.",
      "كان الهدف إثبات مسار متجر كامل وليس Landing Page فقط: يكتشف الزائر المنتج ويحفظ السلة ويتم الطلب ويحصل على رقم ثم يستطيع استرجاع نفس الطلب بأمان."
    ),
    roleText: pair(
      "I built the bilingual information architecture, multi-page Blade interface, product and order models, session cart, checkout transaction, tracking flow, signed order access, local recommendation logic, tests, and deployment packaging.",
      "بنيت هيكل المحتوى ثنائي اللغة، وواجهات Blade متعددة الصفحات، ونماذج المنتجات والطلبات، وسلة الجلسة، ومعاملة الطلب، والتتبع، والوصول الموقع للطلب، ومنطق التوصية المحلي، والاختبارات، وحزمة التشغيل."
    ),
    stack: [
      ["Laravel + PHP", pair("Mature routing, validation, CSRF protection, signed URLs, and test tools.", "توجيه وتحقق وحماية CSRF وروابط موقعة وأدوات اختبار ناضجة.")],
      ["Blade + JavaScript", pair("Fast server-rendered pages with focused browser interactions.", "صفحات سريعة من الخادم مع تفاعلات مركزة في المتصفح.")],
      ["MySQL + Eloquent", pair("Products, orders, and order items with transactional persistence.", "منتجات وطلبات وعناصر طلب محفوظة داخل معاملات.")],
      ["Local matcher", pair("Deterministic recommendations without sending preferences to a third party.", "توصيات محلية دون إرسال تفضيلات المستخدم لطرف خارجي.")]
    ],
    architecture: [
      [pair("Storefront", "المتجر"), pair("Catalogue, product, cart, RTL", "كتالوج ومنتج وسلة وRTL")],
      [pair("Controllers", "المتحكمات"), pair("Validation and checkout workflow", "التحقق ومسار الطلب")],
      [pair("Transaction", "المعاملة"), pair("Order plus order items", "الطلب وعناصره معًا")],
      [pair("Tracking", "التتبع"), pair("Order number + matching email", "رقم الطلب + البريد المطابق")]
    ],
    challenges: [
      [pair("Order privacy", "خصوصية الطلب"), pair("Confirmation now requires a 20-minute signed URL; long-term tracking requires both the public order number and the matching normalized email.", "يتطلب التأكيد رابطًا موقعًا لمدة 20 دقيقة؛ ويتطلب التتبع رقم الطلب العام والبريد المطابق بعد توحيده.")],
      [pair("Atomic checkout", "طلب كامل أو لا شيء"), pair("Order and item records are created inside one database transaction.", "يتم إنشاء الطلب وعناصره داخل معاملة قاعدة بيانات واحدة.")],
      [pair("Bilingual product", "منتج ثنائي اللغة"), pair("Content, typography, direction, themes, and motion work in both Arabic and English.", "يعمل المحتوى والخط والاتجاه والوضعان والحركة بالعربية والإنجليزية.")]
    ],
    evidence: [["4", pair("feature tests", "اختبارات Feature")], ["10", pair("documented screens", "شاشات موثقة")], ["7", pair("public pages", "صفحات عامة")], ["CI", pair("assets + PHP tests", "بناء + اختبارات")]],
    quality: [
      pair("Feature tests prove signed confirmation access and email-scoped tracking.", "تثبت اختبارات Feature الوصول الموقع للتأكيد والتتبع المقيد بالبريد."),
      pair("CI compiles Laravel Mix assets and runs the PHP suite with in-memory SQLite.", "يبني CI ملفات Laravel Mix ويشغل اختبارات PHP باستخدام SQLite في الذاكرة."),
      pair("Docker Compose supplies MySQL, migrations, seed products, and the complete multi-page app.", "يوفر Docker Compose قاعدة MySQL والترحيلات والمنتجات التجريبية والتطبيق متعدد الصفحات."),
      pair("The live demo is a Cloudflare edition of the store: an order is saved in D1 and can be tracked with its number and email.", "الديمو المباشر نسخة من المتجر على Cloudflare: يُحفظ الطلب في D1 ويمكن تتبعه برقمه وبريده.")
    ],
    demos: []
  },
  lexiguard: {
    title: "LexiGuard AI",
    kicker: pair("Individual project · Secure document analysis", "مشروع فردي · تحليل آمن للمستندات"),
    summary: pair(
      "An authenticated Laravel workspace for document upload, text extraction, risk analysis, reports, and bilingual questions grounded in the user's own document.",
      "مساحة Laravel محمية لرفع المستندات واستخراج النص وتحليل المخاطر وإصدار التقارير وطرح أسئلة بالعربية والإنجليزية اعتمادًا على مستند المستخدم نفسه."
    ),
    role: pair("Product design and full-stack development", "تصميم المنتج وتطوير Full-Stack"),
    team: pair("Individual project", "مشروع فردي"),
    status: pair("Live interactive edition", "نسخة تفاعلية حية"),
    image: "../../media/case-heroes/lexiguard",
    gallery: [
      ["../../media/case-screens/lexiguard-dashboard.webp", pair("Contract intelligence dashboard", "لوحة تحليل العقود")],
      ["../../media/case-screens/lexiguard-risk-analysis.webp", pair("Risk and obligations analysis", "تحليل المخاطر والالتزامات")],
      ["../../media/case-screens/lexiguard-arabic-chat.webp", pair("Arabic document assistant", "المساعد الذكي بالعربية")],
      ["https://kareemswidan.github.io/lexiguard-ai-laravel/", pair("See the Laravel edition, page by page", "شاهد نسخة Laravel صفحة بصفحة")]
    ],
    live: "https://kareem-product-suite.kareemswidan11.workers.dev/lexiguard",
    problem: pair(
      "Document analysis products handle sensitive files, so a convincing demo must do more than display a score. It needs real accounts, private ownership, validated uploads, extractable text, explainable findings, and safe deletion.",
      "تتعامل منتجات تحليل المستندات مع ملفات حساسة، لذلك لا يكفي عرض نسبة. يلزم حساب حقيقي وملكية خاصة ورفع متحقق واستخراج نص ونتائج قابلة للشرح وحذف آمن."
    ),
    roleText: pair(
      "I designed the workflow and implemented registration, verification, sessions, document ownership, extraction fallbacks, local analysis, document-grounded chat, reports, admin review, tests, and deployment packaging.",
      "صممت المسار ونفذت التسجيل والتحقق والجلسات وملكية المستندات وبدائل استخراج النص والتحليل المحلي والمحادثة المرتبطة بالمستند والتقارير ومراجعة الإدارة والاختبارات وحزمة التشغيل."
    ),
    stack: [
      ["Laravel + Blade", pair("Secure server workflows and a polished multi-page bilingual interface.", "مسارات خادم آمنة وواجهة احترافية متعددة الصفحات واللغات.")],
      ["MySQL + Eloquent", pair("Explicit ownership between users, documents, analyses, and chats.", "ملكية واضحة بين المستخدمين والمستندات والتحليلات والمحادثات.")],
      ["PDF / Word extractors", pair("Layered parsers keep extraction useful across environments.", "طبقات متعددة للاستخراج تحافظ على الفائدة عبر البيئات.")],
      ["Local analysis + optional AI", pair("Core risk analysis works without a paid key; enrichment is optional.", "تحليل المخاطر الأساسي يعمل دون مفتاح مدفوع والإثراء اختياري.")]
    ],
    architecture: [
      [pair("Secure UI", "واجهة آمنة"), pair("Accounts, uploads, reports, chat", "حسابات ورفع وتقارير ومحادثة")],
      [pair("Authorization", "الصلاحيات"), pair("Session, role, ownership", "جلسة ودور وملكية")],
      [pair("Analysis", "التحليل"), pair("Extraction and risk engine", "استخراج ومحرك مخاطر")],
      [pair("Storage", "التخزين"), pair("Private files + relational records", "ملفات خاصة + سجلات علائقية")]
    ],
    challenges: [
      [pair("Cross-user isolation", "عزل المستخدمين"), pair("Every read, report, question, download, and delete checks document ownership on the server; admins are the only explicit exception.", "كل قراءة أو تقرير أو سؤال أو تنزيل أو حذف يفحص ملكية المستند على الخادم؛ والاستثناء الصريح الوحيد هو الإدارة.")],
      [pair("Extraction reliability", "موثوقية الاستخراج"), pair("PDF and Word processing use primary tools and fallbacks instead of assuming one parser works everywhere.", "تستخدم معالجة PDF وWord أدوات أساسية وبدائل بدل افتراض نجاح محلل واحد في كل بيئة.")],
      [pair("Explainable results", "نتائج قابلة للفهم"), pair("The local engine returns score, clauses, dates, recommendations, and a summary instead of an unexplained label.", "يعيد المحرك المحلي درجة وبنودًا وتواريخ وتوصيات وملخصًا بدل تصنيف بلا تفسير.")]
    ],
    evidence: [["15", pair("feature tests", "اختبار Feature")], ["4", pair("document formats", "صيغ مستندات")], ["2", pair("languages", "لغتان")], ["R2", pair("private demo files", "ملفات تجربة خاصة")]],
    quality: [
      pair("The feature suite covers authentication, upload validation, document questions, reports, deletion, admin access, and ownership rejection.", "تغطي الاختبارات الحسابات والتحقق من الرفع والأسئلة والتقارير والحذف ووصول الإدارة ورفض الملكية الخاطئة."),
      pair("CI builds Vite assets and runs Laravel tests; Docker includes PHP extensions and Poppler.", "يبني CI ملفات Vite ويشغل Laravel، ويتضمن Docker إضافات PHP وPoppler."),
      pair("The live demo is a Cloudflare edition of the app: it stores each document under the signed-in user and limits every D1 and R2 operation to that user.", "الديمو المباشر نسخة من التطبيق على Cloudflare: يحفظ كل مستند للمستخدم المسجل، ويقيد كل عمليات D1 وR2 به.")
    ],
    demos: [["Legal analyst", "demo@lexiguard.ai", "LexiGuard2026!"]]
  },
  dozo: {
    title: "DOZO Intelligence",
    kicker: pair("Individual project · Arabic-first AI product studio", "مشروع فردي · استوديو منتجات وذكاء اصطناعي"),
    summary: pair(
      "A multi-page Arabic-first product-studio experience with real accounts, secure sessions, persisted project briefs, lead capture, and an AI Product Strategist workspace.",
      "تجربة متعددة الصفحات لاستوديو منتجات عربي أولًا، مع حسابات حقيقية وجلسات آمنة وموجزات مشاريع محفوظة ونماذج تواصل ومساحة مستشار منتجات ذكي."
    ),
    role: pair("Product design and full-stack development", "تصميم المنتج وتطوير Full-Stack"),
    team: pair("Individual project", "مشروع فردي"),
    status: pair("Live full-stack application", "تطبيق Full-Stack حي"),
    image: "../../media/case-heroes/dozo",
    gallery: [
      ["../../media/case-screens/dozo-landing.webp", pair("Arabic-first landing page", "الصفحة الرئيسية بواجهة عربية")],
      ["../../media/case-screens/dozo-workspace.webp", pair("Client workspace", "مساحة عمل العميل")],
      ["../../media/case-screens/dozo-ai-brief.webp", pair("Generated AI project brief", "مخرجات المستشار الذكي")]
    ],
    live: "https://kareem-product-suite.kareemswidan11.workers.dev/original/dozo/html/",
    problem: pair(
      "A product studio needs to turn a vague idea into a structured brief while also proving that its public website, account journey, and client workspace are one connected product.",
      "يحتاج استوديو المنتجات إلى تحويل الفكرة غير الواضحة إلى موجز منظم، مع إثبات أن الموقع العام ومسار الحساب ومساحة العميل منتج واحد مترابط."
    ),
    roleText: pair(
      "I designed the Arabic-first brand and multi-page interface, then connected signup, login, hashed sessions, saved briefs, leads, and the strategist workflow to cloud persistence.",
      "صممت الهوية العربية أولًا والواجهة متعددة الصفحات، ثم ربطت إنشاء الحساب والدخول والجلسات المشفرة وحفظ الموجزات والعملاء المحتملين ومسار المستشار بالتخزين السحابي."
    ),
    stack: [
      ["HTML + CSS + JavaScript", pair("Preserves the original custom multi-page design without a framework rewrite.", "يحافظ على التصميم الأصلي المخصص متعدد الصفحات دون إعادة كتابته بإطار.")],
      ["Cloudflare D1", pair("Persists users, sessions, briefs, and leads for the public demo.", "يحفظ المستخدمين والجلسات والموجزات ونماذج التواصل في التجربة العامة.")],
      ["Web Crypto", pair("PBKDF2 passwords and server-stored session-token hashes.", "كلمات مرور PBKDF2 وحفظ تجزئة رمز الجلسة على الخادم.")],
      ["AI strategist", pair("Transforms product answers into a structured, revisitable brief.", "يحول إجابات المنتج إلى موجز منظم يمكن الرجوع إليه.")]
    ],
    architecture: [
      [pair("Multi-page UI", "واجهة متعددة الصفحات"), pair("Marketing, auth, workspace", "تسويق وحساب ومساحة عمل")],
      [pair("API", "الخادم"), pair("Signup, login, briefs, leads", "تسجيل ودخول وموجزات وتواصل")],
      [pair("Security", "الأمان"), pair("PBKDF2 and hashed sessions", "PBKDF2 وجلسات مجزأة")],
      [pair("Database", "قاعدة البيانات"), pair("D1 persistent records", "سجلات D1 محفوظة")]
    ],
    challenges: [
      [pair("Preserving the original design", "الحفاظ على التصميم الأصلي"), pair("Backend routes were added around the existing page system so the public demo keeps the intended visual identity and navigation.", "أضيفت مسارات الـBackend حول نظام الصفحات الموجود حتى تحافظ التجربة العامة على الهوية والتنقل الأصليين.")],
      [pair("Session security", "أمان الجلسة"), pair("The browser receives a random cookie while the database stores only its hash and expiry.", "يحصل المتصفح على Cookie عشوائي بينما تحفظ قاعدة البيانات تجزئته ووقت انتهاءه فقط.")],
      [pair("Useful AI output", "مخرج ذكاء مفيد"), pair("The workspace organizes inputs into a product brief instead of exposing an empty generic chat box.", "تنظم مساحة العمل المدخلات في موجز منتج بدل صندوق محادثة عام وفارغ.")]
    ],
    evidence: [["D1", pair("persistent backend", "Backend محفوظ")], ["PBKDF2", pair("password derivation", "اشتقاق كلمات المرور")], ["Multi-page", pair("original journey", "المسار الأصلي")], ["RTL", pair("Arabic-first UI", "واجهة عربية أولًا")]],
    quality: [
      pair("Same-origin checks protect state-changing API requests.", "تحمي فحوصات المصدر نفسه طلبات تغيير البيانات."),
      pair("Session records expire and store token hashes rather than raw browser tokens.", "تنتهي سجلات الجلسات وتحفظ التجزئة بدل الرمز الخام في المتصفح."),
      pair("The public project lab verifies that DOZO pages and backend routes are included in every production build.", "يتحقق مختبر المشاريع العام من وجود صفحات DOZO ومسارات الخادم في كل بناء إنتاجي.")
    ],
    demos: []
  },
  electrical: {
    title: "Electrical Solutions",
    kicker: pair("Individual project · Responsive business catalogue", "مشروع فردي · كتالوج أعمال متجاوب"),
    summary: pair(
      "A fast multi-page electrical-products website with searchable categories, product details, company information, legal pages, and direct phone and WhatsApp conversion paths.",
      "موقع سريع متعدد الصفحات للمنتجات الكهربائية، مع بحث وتصنيفات وتفاصيل المنتجات ومعلومات الشركة وصفحات قانونية ومسارات مباشرة للاتصال وواتساب."
    ),
    role: pair("Design and front-end development", "التصميم وتطوير الواجهة"),
    team: pair("Individual project", "مشروع فردي"),
    status: pair("Public static deployment", "نسخة Static عامة"),
    image: "../../media/case-heroes/electrical",
    gallery: [
      ["../../media/case-screens/electrical-mobile-home.webp", pair("Responsive mobile experience", "تجربة الهاتف المتجاوبة")],
      ["../../media/case-screens/electrical-product-photo.webp", pair("Original product photography", "صورة المنتج الأصلية")]
    ],
    live: "https://kareemswidan.github.io/kareem-swidan-electrical/",
    problem: pair(
      "A local electrical supplier needs customers to find the right category and contact the business quickly. A heavy account system would add cost without helping that job.",
      "يحتاج مورد كهربائيات محلي إلى وصول العميل بسرعة للتصنيف الصحيح ثم التواصل. إضافة نظام حسابات ثقيل سترفع التكلفة دون خدمة هذا الهدف."
    ),
    roleText: pair(
      "I created the visual system, responsive layouts, multi-page navigation, searchable catalogue behavior, product-detail state, accessibility touches, SEO metadata, and direct contact hand-off.",
      "أنشأت النظام البصري والتصميم المتجاوب والتنقل متعدد الصفحات وسلوك البحث في الكتالوج وحالة تفاصيل المنتج وتحسينات الوصول وبيانات SEO ومسار التواصل المباشر."
    ),
    stack: [
      ["Semantic HTML", pair("Accessible, indexable pages with no runtime dependency.", "صفحات قابلة للوصول والفهرسة دون اعتماد وقت التشغيل.")],
      ["Responsive CSS", pair("One design system scales from desktop to mobile.", "نظام تصميم واحد يتكيف من الحاسوب إلى الهاتف.")],
      ["Vanilla JavaScript", pair("Focused search, filter, navigation, and product-detail behavior.", "بحث وفلترة وتنقل وتفاصيل منتج مركزة.")],
      ["Nginx / CDN", pair("Static delivery is the simplest reliable production architecture for this scope.", "النشر الثابت هو أبسط معمارية إنتاج موثوقة لهذا النطاق.")]
    ],
    architecture: [
      [pair("Pages", "الصفحات"), pair("Home, catalogue, details, company", "الرئيسية والكتالوج والتفاصيل والشركة")],
      [pair("Design", "التصميم"), pair("Shared responsive CSS", "CSS متجاوب مشترك")],
      [pair("Behavior", "السلوك"), pair("Search, filters, URL state", "بحث وفلاتر وحالة الرابط")],
      [pair("Conversion", "التواصل"), pair("Phone and WhatsApp", "الهاتف وواتساب")]
    ],
    challenges: [
      [pair("Complete without a backend", "اكتمال دون Backend"), pair("The architecture stays honest: the site hands off inquiries directly instead of pretending to persist data it does not need.", "تبقى المعمارية واضحة وصادقة: يحول الموقع الاستفسار مباشرة بدل الادعاء بحفظ بيانات لا يحتاجها.")],
      [pair("Multi-page consistency", "اتساق الصفحات"), pair("Shared CSS and JavaScript keep navigation, catalogue behavior, and responsive breakpoints consistent.", "يحافظ CSS وJavaScript المشتركان على اتساق التنقل والكتالوج ونقاط الاستجابة.")],
      [pair("Mobile catalogue", "كتالوج الهاتف"), pair("Product cards, controls, and contact actions remain usable on narrow screens.", "تبقى بطاقات المنتجات وعناصر التحكم والتواصل قابلة للاستخدام على الشاشات الضيقة.")]
    ],
    evidence: [["3", pair("automated tests", "اختبارات آلية")], ["7", pair("complete pages", "صفحات كاملة")], ["0", pair("runtime dependencies", "اعتماد وقت تشغيل")], ["CI", pair("navigation verified", "تنقل متحقق")]],
    quality: [
      pair("Automated tests verify every page, main navigation, search/filter hooks, responsive metadata, and contact links.", "تتحقق الاختبارات من كل صفحة والتنقل والبحث والفلترة وبيانات الاستجابة وروابط التواصل."),
      pair("GitHub Actions runs the same checks on every change.", "يشغّل GitHub Actions الفحوصات نفسها مع كل تغيير."),
      pair("The Nginx Docker image reproduces conventional production static hosting.", "تعيد صورة Nginx في Docker إنشاء استضافة Static إنتاجية تقليدية.")
    ],
    demos: []
  }
};

// The order the home page shows them in; "next case study" follows it round.
const readingOrder = ["farahna", "smartstay", "lexiguard", "velora", "nexora", "dozo", "electrical"];

const labels = {
  en: {
    language: "العربية",
    theme: "Colour theme", dark: "Dark burgundy", blend: "Warm sand and burgundy", light: "Light beige",
    live: "Open the live demo",
    notes: "Project notes", contents: "On this page",
    role: "My role", team: "Team", status: "Status",
    overview: "Overview", problem: "The problem and my contribution",
    problemLabel: "The problem", roleLabel: "What I did",
    race: "Try the booking rule",
    architecture: "How it works", architectureTitle: "How the product is put together",
    stack: "Technologies", stackTitle: "Technologies used, and why", challenges: "Decisions", challengesTitle: "Challenges and decisions",
    gallery: "Screens", galleryTitle: "Real screens from the product",
    evidence: "Evidence", evidenceTitle: "Quality you can verify",
    demo: "Demo access", demoTitle: "Try the protected workflows",
    demoRole: "Role", demoEmail: "Email", demoPassword: "Password",
    demoNote: "Demo credentials are public. Do not upload private data or reuse these passwords.",
    done: "End of case study:", next: "Next project", go: "Go to", all: "All projects", portfolio: "Portfolio", built: "Designed and built by Karim Swidan"
  },
  ar: {
    language: "English",
    theme: "ألوان الموقع", dark: "بورغندي غامق", blend: "رملي دافئ وبورغندي", light: "بيج فاتح",
    live: "افتح الديمو المباشر",
    notes: "بطاقة المشروع", contents: "في هذه الصفحة",
    role: "دوري", team: "الفريق", status: "الحالة",
    overview: "نظرة عامة", problem: "المشكلة ومساهمتي في الحل",
    problemLabel: "المشكلة", roleLabel: "ما الذي أنجزته",
    race: "جرّب قاعدة الحجز",
    architecture: "كيف يعمل", architectureTitle: "كيف بُني المنتج",
    stack: "التقنيات", stackTitle: "التقنيات المستخدمة ولماذا", challenges: "القرارات", challengesTitle: "التحديات والقرارات",
    gallery: "الشاشات", galleryTitle: "شاشات حقيقية من المنتج",
    evidence: "الأدلة", evidenceTitle: "جودة تستطيع التحقق منها",
    demo: "حسابات التجربة", demoTitle: "جرّب المسارات المحمية",
    demoRole: "الدور", demoEmail: "البريد", demoPassword: "كلمة المرور",
    demoNote: "هذه حسابات تجربة عامة. لا ترفع بيانات خاصة ولا تستخدم كلمات المرور نفسها في خدماتك.",
    done: "نهاية دراسة الحالة:", next: "المشروع التالي", go: "انتقل إلى", all: "كل المشاريع", portfolio: "البورتفوليو", built: "صُمم وطُوّر بواسطة كريم سويدان"
  }
};

const textIn = (value, language) => (typeof value === "string" ? value : value[language]);
const arrow = '<span class="go" aria-hidden="true">↗</span>';

// The one interactive piece: a rule of the product, acted out. It is served
// showing a held date, which reads on its own; case-study-demo.js makes it play.
function buildRace(race, language) {
  const words = race.words[language];
  const day = race.day[language];
  const couple = function (index) {
    const won = index === 0;
    return '<div class="raceCouple ' + (won ? "isWinner" : "isLoser") + '" data-couple="' + index + '"><strong>' + race.couples[language][index] + '</strong><p>' + (won ? words.won.held : words.lost.held) + '</p><button type="button" data-act="book">' + words.book + '</button></div>';
  };
  const control = (act) => '<button type="button" data-act="' + act + '"' + (act === "both" ? "" : " hidden") + '>' + words[act] + '</button>';
  return '<div class="race" data-race data-state="held" data-words="' + JSON.stringify(words).replace(/&/g, "&amp;").replace(/"/g, "&quot;") + '">' +
    '<div class="raceBoard">' + couple(0) +
    '<div class="raceDate"><span class="raceDay">' + day[0] + '<b>' + day[1] + '</b>' + day[2] + '</span><span class="raceStatus">' + words.status.held + '</span><span class="raceClock" aria-hidden="true">30:00</span></div>' +
    couple(1) + '</div>' +
    '<p class="raceNote" role="status">' + words.note.both + '</p>' +
    '<div class="raceControls">' + ["both", "pay", "confirm", "wait", "reset"].map(control).join("") + '</div></div>' +
    '<p class="raceDisclaimer">' + textIn(race.disclaimer, language) + '</p>';
}

/* -------------------------------------------------------------------------- *
 * Pure renderer.
 *
 * scripts/build.mjs calls this to write each case study into its own
 * index.html, once per language.
 * -------------------------------------------------------------------------- */
function buildCaseStudyBody(study, language, theme, paths) {
  const t = labels[language];
  const pick = (value) => textIn(value, language);
  // base  — how far the page sits from the repo root, for media
  // home   — the portfolio index in this page's own language
  const base = (paths && paths.base) || "../../";
  const home = (paths && paths.home) || "../../index.html";
  const asset = (path) => path.replace(/^(?:\.\.\/)+/, base);
  // the tags the project card prints, so the two cannot disagree
  const tags = (paths && paths.tags) || [];
  const title = pick(study.title);
  const image = asset(language === "ar" && study.imageAr ? study.imageAr : study.image);

  const slug = Object.keys(studies).find((key) => studies[key] === study);
  const nextSlug = readingOrder[(readingOrder.indexOf(slug) + 1) % readingOrder.length];
  const next = studies[nextSlug];

  const link = (href, text, primary) => '<a' + (primary ? ' class="primary"' : '') + ' href="' + href + '" target="_blank" rel="noreferrer">' + text + arrow + '</a>';
  const liveLink = link(study.live, t.live, true);

  const facts = [[t.role, pick(study.role)], study.team && [t.team, pick(study.team)], [t.status, pick(study.status)]].filter(Boolean);

  const stack = study.stack.map((item) => '<div><dt>' + item[0] + '</dt><dd>' + pick(item[1]) + '</dd></div>').join("");
  const architecture = study.architecture.map((item) => '<li><h3>' + pick(item[0]) + '</h3><p>' + pick(item[1]) + '</p></li>').join("");
  const challenges = study.challenges.map((item) => '<article><h3>' + pick(item[0]) + '</h3><p>' + pick(item[1]) + '</p></article>').join("");
  const isImage = (item) => /\.(webp|jpe?g|png|gif|avif|svg)$/i.test(item[0]);
  const gallery = study.gallery.filter(isImage).map((item) => '<figure><img src="' + asset(item[0]) + '" alt="' + pick(item[1]) + '" loading="lazy"><figcaption>' + pick(item[1]) + '</figcaption></figure>').join("");
  const tours = study.gallery.filter((item) => !isImage(item)).map((item) => '<p class="galleryTour">' + link(item[0], pick(item[1])) + '</p>').join("");
  const evidence = study.evidence.map((item) => '<div><dt>' + pick(item[1]) + '</dt><dd>' + item[0] + '</dd></div>').join("");
  const quality = study.quality.map((item) => '<li>' + pick(item) + '</li>').join("");

  // Every section names itself once; the contents list is built from the same
  // array, so it cannot list a section the page does not have.
  const sections = [
    { id: "overview", label: t.overview, title: t.problem, body: '<div class="overviewPair"><div><h3>' + t.problemLabel + '</h3><p>' + pick(study.problem) + '</p></div><div><h3>' + t.roleLabel + '</h3><p>' + pick(study.roleText) + '</p></div></div>' },
    { id: "technologies", label: t.stack, title: t.stackTitle, body: '<dl class="stackList">' + stack + '</dl>' },
    study.race && { id: "try-it", label: t.race, title: pick(study.race.title), body: '<p class="sectionLead">' + pick(study.race.text) + '</p>' + buildRace(study.race, language) },
    { id: "how-it-works", label: t.architecture, title: t.architectureTitle, body: '<ol class="architecture">' + architecture + '</ol>' },
    { id: "decisions", label: t.challenges, title: t.challengesTitle, body: '<div class="challengeList">' + challenges + '</div>' },
    { id: "screens", label: t.gallery, title: t.galleryTitle, body: '<div class="gallery">' + gallery + '</div>' + tours },
    { id: "evidence", label: t.evidence, title: t.evidenceTitle, body: '<dl class="evidenceGrid">' + evidence + '</dl><ul class="qualityList">' + quality + '</ul>' },
    study.demos.length && { id: "demo-access", label: t.demo, title: t.demoTitle, body: '<div class="tableScroll"><table class="demoTable"><thead><tr><th>' + t.demoRole + '</th><th>' + t.demoEmail + '</th><th>' + t.demoPassword + '</th></tr></thead><tbody>' + study.demos.map((item) => '<tr><td>' + item[0] + '</td><td><code>' + item[1] + '</code></td><td><code>' + item[2] + '</code></td></tr>').join("") + '</tbody></table></div><p class="demoNote">' + t.demoNote + '</p>' }
  ].filter(Boolean);

  return (
    '<header class="caseHeader"><nav class="shell caseNav"><a class="backLink" href="' + home + '#projects"><span aria-hidden="true">' + (language === "ar" ? "→" : "←") + '</span> ' + t.portfolio + '</a><div class="navTools"><div class="themePicker" role="group" aria-label="' + t.theme + '">' + ["dark", "blend", "light"].map((name) => '<button type="button" data-theme-choice="' + name + '" aria-pressed="' + (name === theme) + '" aria-label="' + t[name] + '" title="' + t[name] + '"></button>').join("") + '</div><button id="languageToggle">' + t.language + '</button></div></nav><span class="readingBar" aria-hidden="true"></span></header>' +
    '<main><section class="shell caseHero"><div><p class="eyebrow">' + pick(study.kicker) + '</p><h1>' + title + '</h1></div><div><p class="heroSummary">' + pick(study.summary) + '</p><ul class="techChips" aria-label="' + t.stack + '">' + tags.map((tag) => '<li>' + tag + '</li>').join("") + '</ul><div class="heroActions">' + liveLink + '</div></div></section>' +
    '<div class="heroStage' + (study.phone ? ' hasPhone' : '') + '"><div class="heroMedia"><img src="' + image + '-1280.webp" srcset="' + image + '-1280.webp 1280w, ' + image + '-2560.webp 2560w" sizes="(max-width: 1304px) 88vw, 1080px" width="1280" height="720" fetchpriority="high" alt="' + title + (language === "ar" ? " — واجهة المنتج" : " interface") + '"></div>' +
    (study.phone ? '<div class="heroPhone"><img src="' + asset(pick(study.phone)) + '" width="390" height="844" alt="' + title + (language === "ar" ? " على الهاتف" : " on a phone") + '"></div>' : '') + '</div>' +
    '<div class="shell caseBody"><aside class="caseNotes"><div class="notesCard"><p class="notesTitle">' + t.notes + '</p><dl>' + facts.map((item) => '<div><dt>' + item[0] + '</dt><dd>' + item[1] + '</dd></div>').join("") + '</dl><div class="heroActions">' + liveLink + '</div></div>' +
    '<nav class="contents" aria-label="' + t.contents + '"><ol>' + sections.map((item) => '<li><a href="#' + item.id + '">' + item.label + '</a></li>').join("") + '</ol></nav></aside>' +
    '<div class="caseSections">' + sections.map((item) => '<section class="caseSection" id="' + item.id + '"><h2>' + item.title + '</h2>' + item.body + '</section>').join("") + '</div></div>' +
    // Outside the study's own column and in the next product's colours, so it
    // reads as the way out rather than as one more section of this study.
    '<section class="caseEnd" data-project="' + nextSlug + '" aria-labelledby="next-project"><div class="shell"><p class="caseDone">' + t.done + ' ' + title + '</p><div class="caseEndGrid"><div><h2 id="next-project"><span>' + t.next + '</span> ' + pick(next.title) + '</h2><p class="caseEndType">' + pick(next.kicker).split("·").pop().trim() + '</p><div class="heroActions"><a class="primary nextCase" href="../' + nextSlug + '/">' + t.go + ' ' + pick(next.title) + '<span class="onward" aria-hidden="true">' + (language === "ar" ? "←" : "→") + '</span></a><a href="' + home + '#projects">' + t.all + '</a></div></div>' +
    '<a class="caseEndMedia" href="../' + nextSlug + '/" tabindex="-1"><img src="' + base + 'media/project-mockups/' + nextSlug + '-mockup.webp" width="1600" height="900" loading="lazy" alt="' + pick(next.title) + '"></a></div></div></section></main>' +
    '<footer class="shell caseFooter"><span>' + t.built + '</span><a href="' + home + '">' + t.portfolio + '</a></footer>'
  );
}

function caseStudyTitle(study, language) {
  return textIn(study.title, language) + (language === "ar" ? " — دراسة حالة" : " — Case Study");
}

globalThis.CASE_STUDY_MODEL = { studies, readingOrder, labels, buildCaseStudyBody, caseStudyTitle };

// No browser loads this file any more. scripts/build.mjs renders every case
// study into its own HTML, and case-study-page.js carries the two controls the
// rendered page still needs, so the studies data and the renderer stay here as
// a build-time module instead of shipping 48KB to every reader.
