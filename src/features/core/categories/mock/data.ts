import type { Category } from "../../contracts/category.types";

export const mockCategories: Category[] = [
  { id: "40000000-0000-4000-8000-000000000001", name: "أدوات الورش", slug: "workshop-tools", description: "معدات الحفر والقص والنجارة.", isActive: true },
  { id: "40000000-0000-4000-8000-000000000002", name: "أدوات الحدائق", slug: "garden-tools", description: "معدات العناية بالحدائق والمساحات الخضراء.", isActive: true },
  { id: "40000000-0000-4000-8000-000000000003", name: "معدات البناء", slug: "construction-tools", description: "معدات الترميم والصيانة.", isActive: true },
  { id: "40000000-0000-4000-8000-000000000004", name: "أدوات التنظيف", slug: "cleaning-tools", description: "أدوات تنظيف للمنازل والمرافق.", isActive: true },
];
