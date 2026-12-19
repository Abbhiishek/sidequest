import type { Config } from "@react-router/dev/config";

export default {
  // Server-render pages (game listings, landing pages) for fast first load and SEO.
  // Gameplay itself runs in the browser.
  ssr: true,
} satisfies Config;
