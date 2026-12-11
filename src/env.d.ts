interface ImportMetaEnv {
  /** Publik Mapbox-token (börjar med pk.). Utan den visas den ritade jordgloben. */
  readonly VITE_MAPBOX_TOKEN?: string
  /** Adressen där sidan ligger, utan snedstreck sist. Används i index.html, i länkarna till delningsbilden. */
  readonly VITE_SITE_URL?: string
}
