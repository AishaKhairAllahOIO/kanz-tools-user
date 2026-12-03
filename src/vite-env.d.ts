/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_USE_MOCK: "true" | "false"
  /** Country code in front of phone fields, e.g. "+963" (default) or "+1". */
  readonly VITE_PHONE_COUNTRY_CODE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
