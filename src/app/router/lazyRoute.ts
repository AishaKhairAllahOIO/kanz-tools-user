import { createElement, type ComponentType } from "react";
import type { RouteObject } from "react-router";
import { ProtectedRoute } from "./guard/ProtectedRoute";

type PageModule<K extends string> = Record<K, ComponentType>;

export function lazyPage<K extends string>(
  load: () => Promise<PageModule<K>>,
  exportName: K,
  options: { protectedRoute?: boolean } = {},
): Pick<RouteObject, "lazy"> {
  return {
    lazy: async () => {
      const Page = (await load())[exportName];
      const Component = options.protectedRoute
        ? () => createElement(ProtectedRoute, null, createElement(Page))
        : Page;
      return { Component };
    },
  };
}
