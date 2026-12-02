const ROUTE_FALLBACKS: readonly [RegExp, string][] = [
  [/^\/products\/[^/]+$/, "/products"],
  [/^\/variants\/[^/]+\/units$/, "/products"],
  [/^\/units\/[^/]+$/, "/products"],
  [/^\/categories\/[^/]+$/, "/products"],
  [/^\/packages\/[^/]+$/, "/packages"],
  [/^\/checkout\/success\/[^/]+$/, "/orders"],
  [/^\/orders\/[^/]+$/, "/orders"],
  [/^\/payments\/[^/]+$/, "/orders"],
  [/^\/account\/addresses\/[^/]+$/, "/account/addresses"],
  [/^\/provider\/units\/[^/]+$/, "/provider/units"],
  [/^\/checkout$/, "/cart"],
  [/^\/cart$/, "/products"],
  [/^\/products$/, "/"],
  [/^\/packages$/, "/"],
  [/^\/orders$/, "/account"],
  [/^\/payments$/, "/orders"],
  [/^\/account\/addresses$/, "/account"],
  [/^\/account\/favorites$/, "/products"],
  [/^\/notifications$/, "/account"],
  [/^\/provider\/(units|earnings|publication-requests)$/, "/provider"],
  [/^\/provider$/, "/account"],
  [/^\/account$/, "/"],
];

export function getRouteFallback(pathname: string): string {
  return ROUTE_FALLBACKS.find(([pattern]) => pattern.test(pathname))?.[1] ?? "/";
}
