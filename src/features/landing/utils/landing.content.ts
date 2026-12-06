import { t } from "@shared/i18n";

export const HERO_CONTENT = {
  titleLines: [t("landing:hero.titleLines.0"), t("landing:hero.titleLines.1")],
  offer: t("landing:hero.offer"),
  cta: t("landing:hero.cta"),
  badges: {
    price: t("landing:hero.badges.price"),
    trusted: t("landing:hero.badges.trusted"),
    support: t("landing:hero.badges.support"),
  },
} as const;

export const STEPS_CONTENT = {
  useAndReturn: {
    title: t("landing:steps.useAndReturn.title"),
    description: t("landing:steps.useAndReturn.description"),
  },
  book: {
    number: "2",
    title: t("landing:steps.book.title"),
    description: t("landing:steps.book.description"),
  },
  pick: {
    number: "1",
    title: t("landing:steps.pick.title"),
    description: t("landing:steps.pick.description"),
  },
} as const;

export const LANDING_ROW_SIZE = 5;

export const CARD_LABELS = {
  details: t("landing:card.details"),
  addToCart: t("landing:card.addToCart"),
  rating: t("landing:card.rating"),
  deposit: t("landing:card.deposit"),
  includes: t("landing:card.includes"),
} as const;

export const PACKAGES_CONTENT = {
  title: t("landing:packages.title"),
  viewAll: t("landing:packages.viewAll"),
  cards: Array.from({ length: LANDING_ROW_SIZE }, (_, index) => ({
    id: `package-${index + 1}`,
    name: t("landing:packages.cards.name"),
    summary: t("landing:packages.cards.summary"),
    rating: t("landing:packages.cards.rating"),
    chips: [t("landing:packages.cards.chips.0"), t("landing:packages.cards.chips.1")],
    moreChip: t("landing:packages.cards.moreChip"),
    saving: t("landing:packages.cards.saving"),
    price: t("landing:packages.cards.price"),
    priceLabel: t("landing:packages.cards.priceLabel"),
    deposit: t("landing:packages.cards.deposit"),
  })),
};

export const POPULAR_TOOLS_CONTENT = {
  title: t("landing:popularTools.title"),
  viewAll: t("landing:popularTools.viewAll"),
  cards: Array.from({ length: LANDING_ROW_SIZE }, (_, index) => ({
    id: `tool-${index + 1}`,
    name: t("landing:popularTools.cards.name"),
    summary: t("landing:popularTools.cards.summary"),
    rating: t("landing:popularTools.cards.rating"),
    price: t("landing:popularTools.cards.price"),
    priceLabel: t("landing:popularTools.cards.priceLabel"),
    deposit: t("landing:popularTools.cards.deposit"),
  })),
};

export interface BannerSegment {
  text: string;
  tone?: "prime" | "teal" | "small";
}

export const BANNERS_CONTENT = {
  cta: t("landing:banners.cta"),
  rent: {
    title: [
      { text: t("landing:banners.rent.title.0.text") },
      { text: t("landing:banners.rent.title.1.text"), tone: "prime" },
      { text: t("landing:banners.rent.title.2.text") },
    ],
    subtitle: [{ text: t("landing:banners.rent.subtitle.0.text") }],
    discount: [
      { text: t("landing:banners.rent.discount.0.text"), tone: "small" },
      { text: "20" },
      { text: "%", tone: "small" },
    ],
  },
  tools: {
    tagline: [{ text: t("landing:banners.tools.tagline.0.text") }],
    titleLines: [
      [{ text: t("landing:banners.tools.titleLines.0.0.text") }, { text: t("landing:banners.tools.titleLines.0.1.text"), tone: "teal" }],
      [{ text: t("landing:banners.tools.titleLines.1.0.text") }],
    ],
    subtitle: [{ text: t("landing:banners.tools.subtitle.0.text") }],
  },
} as const satisfies {
  cta: string;
  rent: Record<string, readonly BannerSegment[]>;
  tools: Record<string, readonly BannerSegment[] | readonly (readonly BannerSegment[])[]>;
};

export const TESTIMONIALS_CONTENT = {
  title: t("landing:testimonials.title"),
  subtitle:
    t("landing:testimonials.subtitle"),
  role: t("landing:testimonials.role"),
  rating: "4.9",
  cards: [
    {
      id: "nour",
      avatar: "nour",
      name: t("landing:testimonials.cards.0.name"),
      quote: [
        t("landing:testimonials.cards.0.quote.0"),
        t("landing:testimonials.cards.0.quote.1"),
      ],
    },
    {
      id: "tareq-1",
      avatar: "tareqWide",
      name: t("landing:testimonials.cards.1.name"),
      quote: [
        t("landing:testimonials.cards.1.quote.0"),
        t("landing:testimonials.cards.1.quote.1"),
      ],
    },
    {
      id: "tareq-2",
      avatar: "tareq",
      name: t("landing:testimonials.cards.2.name"),
      quote: [
        t("landing:testimonials.cards.2.quote.0"),
        t("landing:testimonials.cards.2.quote.1"),
      ],
    },
  ],
} as const;

export const FAQ_CONTENT = {
  title: t("landing:faq.title"),
  items: [
    {
      id: "how-to-rent",
      question: t("landing:faq.items.0.question"),
      answer: t("landing:faq.items.0.answer"),
    },
    {
      id: "multiple-tools",
      question: t("landing:faq.items.1.question"),
      answer: t("landing:faq.items.1.answer"),
    },
    {
      id: "account-required",
      question: t("landing:faq.items.2.question"),
      answer: t("landing:faq.items.2.answer"),
    },
  ],
} as const;

export const FEATURES_CONTENT = {
  support: { title: t("landing:features.support.title"), caption: t("landing:features.support.caption") },
  price: { title: t("landing:features.price.title"), caption: t("landing:features.price.caption") },
  trusted: { title: t("landing:features.trusted.title"), caption: t("landing:features.trusted.caption") },
} as const;

export interface FooterLinkItem {
  id: string;
  label: string;
}

export const FOOTER_CONTENT = {
  help: {
    title: t("landing:footer.help.title"),
    links: [
      { id: "faq", label: t("landing:footer.help.links.faq") },
      { id: "helpCenter", label: t("landing:footer.help.links.helpCenter") },
      { id: "privacy", label: t("landing:footer.help.links.privacy") },
      { id: "terms", label: t("landing:footer.help.links.terms") },
      { id: "refund", label: t("landing:footer.help.links.refund") },
    ],
  },
  account: {
    title: t("landing:footer.account.title"),
    links: [
      { id: "login", label: t("landing:footer.account.links.login") },
      { id: "register", label: t("landing:footer.account.links.register") },
      { id: "orders", label: t("landing:footer.account.links.orders") },
      { id: "tools", label: t("landing:footer.account.links.tools") },
      { id: "favorites", label: t("landing:footer.account.links.favorites") },
      { id: "addresses", label: t("landing:footer.account.links.addresses") },
      { id: "logout", label: t("landing:footer.account.links.logout") },
    ],
  },
  services: {
    title: t("landing:footer.services.title"),
    links: [
      { id: "plumbing", label: t("landing:footer.services.links.plumbing") },
      { id: "electrical", label: t("landing:footer.services.links.electrical") },
      { id: "painting", label: t("landing:footer.services.links.painting") },
      { id: "carpentry", label: t("landing:footer.services.links.carpentry") },
      { id: "cleaning", label: t("landing:footer.services.links.cleaning") },
      { id: "appliances", label: t("landing:footer.services.links.appliances") },
    ],
  },
  quickLinks: {
    title: t("landing:footer.quickLinks.title"),
    links: [
      { id: "home", label: t("landing:footer.quickLinks.links.home") },
      { id: "services", label: t("landing:footer.quickLinks.links.services") },
      { id: "about", label: t("landing:footer.quickLinks.links.about") },
      { id: "packages", label: t("landing:footer.quickLinks.links.packages") },
      { id: "products", label: t("landing:footer.quickLinks.links.products") },
    ],
  },
  brand: {
    name: t("landing:footer.brand.name"),
    tagline: t("landing:footer.brand.tagline"),
  },
  contact: {
    title: t("landing:footer.contact.title"),
    email: t("landing:footer.contact.email"),
    phone: t("landing:footer.contact.phone"),
    address: t("landing:footer.contact.address"),
  },
} as const;
