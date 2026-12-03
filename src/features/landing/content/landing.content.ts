/**
 * Landing page copy, exactly as drawn in Figma (node 14:8411).
 * Strings are kept verbatim — including spacing, punctuation and spelling —
 * so do not "fix" them here; change the design first.
 */

export const HERO_CONTENT = {
  titleLines: ["لا تشترِ مثقاباً تستعمله مرة واحدة،", "استأجره بقيمة فنجان قهوة!"],
  offer: "وفر 20% على طلبك الاول",
  cta: "منتجاتنا",
  badges: {
    price: "أسعار واضحة",
    trusted: "معدات موثوقة",
    support: "دعم فني",
  },
} as const;

export const STEPS_CONTENT = {
  useAndReturn: {
    title: "استخدمها واعدها",
    description: "مع بطاقة تعليم للاستخدام الآمن.",
  },
  book: {
    number: "2",
    title: "احجز موعدك",
    description: "استلام من نقطة قريبة أو توصيل.",
  },
  pick: {
    number: "1",
    title: "اختر الأداة",
    description: "تصفّح الكتلوج بالصورة و الاسعار",
  },
} as const;

/** Cards shown per row in the packages / popular-tools sections (the row is never clipped). */
export const LANDING_ROW_SIZE = 3;

/** Labels shared by every product / package card. */
export const CARD_LABELS = {
  details: "التفاصيل",
  addToCart: "أضف إلى السلة",
  rating: "التقييم ٤ من ٥",
  deposit: "تأمين مسترد: ",
  includes: "تحتوي الباقة على",
} as const;

export const PACKAGES_CONTENT = {
  title: "باقات الأعمال الجاهزة ",
  viewAll: "عرض الكل",
  // Placeholder cards, used until the real packages are loaded.
  cards: Array.from({ length: LANDING_ROW_SIZE }, (_, index) => ({
    id: `package-${index + 1}`,
    name: "باقة أدوات الصيانة العامة الشاملة",
    summary: "٨ أدوات – جاهزة للاستخدام – بتأمين واحد",
    rating: "٤٫٨",
    chips: ["مثقاب مطرقي لاسلكي", "منشار دائري"],
    moreChip: "و6 أدوات أخرى",
    saving: "وفّر ٤٥٪ مقارنة بإيجار الأدوات منفردة",
    price: "٦٠ ل.س",
    priceLabel: "سعر الإيجار بالساعة",
    deposit: "٣٠٠ ر.س",
  })),
};

export const POPULAR_TOOLS_CONTENT = {
  title: "الأدوات الأكثر طلباً",
  viewAll: "عرض الكل",
  // Placeholder cards, used until the real units are loaded.
  cards: Array.from({ length: LANDING_ROW_SIZE }, (_, index) => ({
    id: `tool-${index + 1}`,
    name: "مثقاب مطرقي لاسلكي",
    summary: "١٨ فولت – بطاريتان – حقيبة حمل",
    rating: "٤٫٦",
    price: "٢٥ ل.س",
    priceLabel: "سعر الإيجار بالساعة",
    deposit: "١٠٠ ر.س",
  })),
};

export const BANNERS_CONTENT = {
  cta: "احجز الان",
  rent: "استأجر أدواتك بأفضل الأسعار! خصومات على الباقات، وتأمين مسترد على حجوزاتك. خصم 20%",
  tools: "تأجير الأدوات والمعدات والباقات الشاملة. استأجر ما تحتاجه بالساعة بكل سهولة ومرونة",
} as const;

export const TESTIMONIALS_CONTENT = {
  title: "ماذا يقول عملاؤنا عن تجربة التأجير مع كنز تولز؟",
  subtitle:
    "آراء حقيقية من مقاولين، مهندسين، وأصحاب مشاريع اعتمدوا على سرعة التوصيل، جاهزية المعدات، ووضوح الإجراءات.",
  role: "مهندس تنفيذ مشاريع ",
  rating: "4.9",
  // Left → right, as laid out in Figma.
  cards: [
    {
      id: "nour",
      avatar: "nour",
      name: "د.نور علي",
      quote: [
        "«نظام التأجير بالساعة وفر علينا تكاليف كبيرة في مهام الصيانة الطارئة.",
        "عملية الحجز الإلكتروني واضحة جداً .»",
      ],
    },
    {
      id: "tareq-1",
      avatar: "tareqWide",
      name: "م. طارق المنصور",
      quote: [
        "« شفافية كاملة في التسعير بالساعة أو",
        "اليوم، وسرعة استرداد مبلغ التأمين فور تسليم المعدات وفحصها دون أي إجراءات معقدة.»",
      ],
    },
    {
      id: "tareq-2",
      avatar: "tareq",
      name: "م. طارق المنصور",
      quote: [
        "««خدمة الاستلام من موقع العمل بعد انتهاء فترة الحجز مريحة للغاية",
        " المندوب حضر في الساعة المتفق عليها وأنهى محضر الاستلام خلال دقائق.»",
      ],
    },
  ],
} as const;

export const FAQ_CONTENT = {
  title: "الأسئلة الشائعة",
  // Top → bottom, as laid out in Figma.
  items: [
    {
      id: "how-to-rent",
      question: "كيف يمكنني استئجار أداة من الموقع؟",
      answer: "تصفح الادوات اختر الاداة المناسبة حدد  مدة الايجار ثم اكمل طلب الحجز",
    },
    {
      id: "multiple-tools",
      question: "هل  يمكنني استئجار أكثر من أداة في نفس الطلب؟",
      answer: "نعم يمكنك اختيار عدة أدوات و إضافتها إلى طلب الحجز إذا كانت متاحة",
    },
    {
      id: "account-required",
      question: "هل أحتاج إلى إنشاء حساب لاستئجار الأدوات ؟ ",
      answer: "نعم تحتاج حساب لحجز الأدوات و لتسهيل إدارة حجوزاتك و متابعتها",
    },
  ],
} as const;

export const FEATURES_CONTENT = {
  // Left → right, as laid out in Figma.
  support: { title: "دعم فني", caption: "فريق جاهز  لمساعدك " },
  price: { title: "أسعار واضحة", caption: "تكلفة محددة قبل الحجز" },
  trusted: { title: "معدات موثوقة", caption: "مفحوصة و جاهزة للاستخدام" },
} as const;

export const FOOTER_CONTENT = {
  help: {
    title: "المساعدة والدعم",
    links: [
      "الأسئلة الشائعة",
      "مركز المساعدة",
      "سياسة الخصوصية ",
      "الشروط والأحكام",
      "سياسة الإلغاء والاسترداد",
    ],
  },
  account: {
    title: "حسابك",
    links: ["تسجيل الدخول", "إنشاء حساب", "طلباتي", "أدواتي", "مفضلاتي", "عناويني", "تسجيل الخروج"],
  },
  services: {
    title: "خدماتنا",
    links: ["السباكة", "الكهرباء ", "الدهان", "النجارة ", "التنظيف ", "صيانة الأجهزة"],
  },
  quickLinks: {
    title: "روابط سريعة",
    links: ["الرئيسية", "خدماتنا", "من نحن", "الباقات ", "المنتجات"],
  },
  brand: {
    name: "كنز تولز",
    tagline: "خدمات منزلية أسهل، وتجربة أكثر وضوحاً.",
  },
  contact: {
    title: "تواصل معنا",
    email: "البريد الاكتروني:kanztools@gmail.com",
    phone: "رقم الهاتف:0920039623",
    address: "دمشق العفيف",
  },
} as const;
