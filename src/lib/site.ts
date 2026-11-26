export const siteName = "Snapmo Photobooth";
export const siteTitle = "Snapmo Photobooth — Vintage Photo Strips Online";
export const siteDescription =
  "Take vintage-style photos, try live filters, and download classic photo strips with Snapmo Photobooth—free and online.";

export function getSiteUrl(productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  if (!productionUrl) return new URL("http://localhost:3000");
  return new URL(productionUrl.startsWith("http") ? productionUrl : `https://${productionUrl}`);
}

export const siteUrl = getSiteUrl();
