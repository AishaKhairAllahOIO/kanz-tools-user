import type { CatalogUnit, ProductDetails } from "../../../core/contracts/product.types";

const categoryIds = {
  workshop: "40000000-0000-4000-8000-000000000001",
  garden: "40000000-0000-4000-8000-000000000002",
  construction: "40000000-0000-4000-8000-000000000003",
  cleaning: "40000000-0000-4000-8000-000000000004",
};

export const mockProductDetails: ProductDetails[] = [
  {
    id: "60000000-0000-4000-8000-000000000001",
    categoryId: categoryIds.workshop,
    name: "مثقاب كهربائي",
    description: "مثقاب عملي للأعمال المنزلية والتركيب اليومي.",
    safetyInformation: "استخدم نظارات واقية وثبّت القطعة قبل التشغيل.",
    variants: [{
      id: "70000000-0000-4000-8000-000000000001",
      productId: "60000000-0000-4000-8000-000000000001",
      name: "مثقاب ١٣ مم",
      specifications: { power: "750W", chuck: "13 mm" },
      insuranceAmount: "15000.00",
    }],
  },
  {
    id: "60000000-0000-4000-8000-000000000002",
    categoryId: categoryIds.workshop,
    name: "صاروخ قص",
    description: "أداة لقص المعادن وتجهيزها لأعمال الورشة.",
    safetyInformation: "استخدم واقي الوجه ولا تزل غطاء القرص.",
    variants: [{
      id: "70000000-0000-4000-8000-000000000002",
      productId: "60000000-0000-4000-8000-000000000002",
      name: "صاروخ ١١٥ مم",
      specifications: { power: "900W", disc: "115 mm" },
      insuranceAmount: "18000.00",
    }],
  },
  {
    id: "60000000-0000-4000-8000-000000000003",
    categoryId: categoryIds.workshop,
    name: "منشار دائري",
    description: "منشار خشب بدقة مناسبة لأعمال النجارة المنزلية.",
    variants: [{
      id: "70000000-0000-4000-8000-000000000003",
      productId: "60000000-0000-4000-8000-000000000003",
      name: "منشار ١٨٥ مم",
      specifications: { power: "1400W", disc: "185 mm" },
      insuranceAmount: "25000.00",
    }],
  },
  {
    id: "60000000-0000-4000-8000-000000000004",
    categoryId: categoryIds.garden,
    name: "آلة قص العشب",
    description: "آلة خفيفة لترتيب المساحات الخضراء والحدائق.",
    variants: [{
      id: "70000000-0000-4000-8000-000000000004",
      productId: "60000000-0000-4000-8000-000000000004",
      name: "آلة قص كهربائية",
      specifications: { power: "1200W", width: "32 cm" },
      insuranceAmount: "20000.00",
    }],
  },
  {
    id: "60000000-0000-4000-8000-000000000005",
    categoryId: categoryIds.construction,
    name: "سقالة ألمنيوم",
    description: "سقالة قابلة للطي لأعمال الدهان والصيانة.",
    variants: [{
      id: "70000000-0000-4000-8000-000000000005",
      productId: "60000000-0000-4000-8000-000000000005",
      name: "سقالة ارتفاع مترين",
      specifications: { height: "2 m", capacity: "150 kg" },
      insuranceAmount: "30000.00",
    }],
  },
  {
    id: "60000000-0000-4000-8000-000000000006",
    categoryId: categoryIds.cleaning,
    name: "غسالة ضغط",
    description: "غسالة ضغط لتنظيف الممرات والسيارات والمعدات.",
    variants: [{
      id: "70000000-0000-4000-8000-000000000006",
      productId: "60000000-0000-4000-8000-000000000006",
      name: "غسالة ١٢٠ بار",
      specifications: { pressure: "120 bar", power: "1600W" },
      insuranceAmount: "22000.00",
    }],
  },
];

const toUnitProduct = ({ id, name, categoryId, description, safetyInformation }: ProductDetails): NonNullable<CatalogUnit["product"]> => ({
  id,
  name,
  categoryId,
  description,
  safetyInformation,
});

const unit = (
  id: string,
  variantIndex: number,
  title: string,
  providerDisplayName: string,
  amount: string,
  conditionGrade: CatalogUnit["conditionGrade"],
): CatalogUnit => ({
  id,
  providerId: `22222222-2222-4222-8222-22222222222${variantIndex + 1}`,
  variant: mockProductDetails[variantIndex].variants?.[0],
  product: toUnitProduct(mockProductDetails[variantIndex]),
  title,
  description: `أداة متاحة للإيجار من ${providerDisplayName}.`,
  approvalStatus: "APPROVED",
  operationalStatus: "ACTIVE",
  conditionGrade,
  providerDisplayName,
  rentalPrices: [
    { periodUnit: "DAY", amount },
    { periodUnit: "HOUR", amount: `${Number(amount) / 8}.00` },
  ],
});

export const mockCatalogUnits: CatalogUnit[] = [
  unit("80000000-0000-4000-8000-000000000001", 0, "مثقاب بوش - حالة ممتازة", "ورشة الشام", "50000.00", "EXCELLENT"),
  unit("80000000-0000-4000-8000-000000000002", 0, "مثقاب ماكيتا - حالة جيدة", "أدوات المدينة", "42000.00", "GOOD"),
  unit("80000000-0000-4000-8000-000000000003", 1, "صاروخ قص احترافي", "ورشة الشام", "38000.00", "EXCELLENT"),
  unit("80000000-0000-4000-8000-000000000004", 2, "منشار خشب دائري", "مركز العدد", "60000.00", "GOOD"),
  unit("80000000-0000-4000-8000-000000000005", 3, "آلة قص عشب كهربائية", "حدائق دمشق", "45000.00", "EXCELLENT"),
  unit("80000000-0000-4000-8000-000000000006", 4, "سقالة ألمنيوم قابلة للطي", "مركز العدد", "75000.00", "GOOD"),
  unit("80000000-0000-4000-8000-000000000007", 5, "غسالة ضغط عالية", "أدوات المدينة", "55000.00", "EXCELLENT"),
  unit("80000000-0000-4000-8000-000000000008", 1, "صاروخ قص خفيف", "معدات الشام", "32000.00", "FAIR"),
];

export const mockCatalogUnitApprovalTimes: Record<string, string> = Object.fromEntries(
  mockCatalogUnits.map((catalogUnit, index) => [
    catalogUnit.id ?? "",
    new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
  ]),
);
