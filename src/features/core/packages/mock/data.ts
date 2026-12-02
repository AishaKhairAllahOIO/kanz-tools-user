import type { Package } from "../../contracts/package.types";

export const mockPackages: Package[] = [
  {
    id: "50000000-0000-4000-8000-000000000001",
    name: "باقة تجديد المنزل",
    description: "الأدوات الأساسية للدهان والتركيب والصيانة المنزلية.",
    packageType: "CURATED",
    supportsTechnician: true,
    technicianFee: "25000.00",
    items: [
      { id: "51000000-0000-4000-8000-000000000001", variantId: "70000000-0000-4000-8000-000000000001", quantity: 1 },
      { id: "51000000-0000-4000-8000-000000000002", variantId: "70000000-0000-4000-8000-000000000002", quantity: 1 },
    ],
  },
  {
    id: "50000000-0000-4000-8000-000000000002",
    name: "باقة العناية بالحديقة",
    description: "معدات عملية لترتيب الحديقة والعناية بها.",
    packageType: "CURATED",
    supportsTechnician: false,
    items: [
      { id: "51000000-0000-4000-8000-000000000003", variantId: "70000000-0000-4000-8000-000000000004", quantity: 1 },
    ],
  },
  {
    id: "50000000-0000-4000-8000-000000000003",
    name: "باقة التنظيف العميق",
    description: "غسالة ضغط وأدوات مساعدة لتنظيف المساحات الخارجية.",
    packageType: "CURATED",
    supportsTechnician: true,
    technicianFee: "18000.00",
    items: [
      { id: "51000000-0000-4000-8000-000000000004", variantId: "70000000-0000-4000-8000-000000000006", quantity: 1 },
    ],
  },
];
