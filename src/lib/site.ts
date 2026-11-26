export const siteName = "SnapMo";
export const siteTitle = "SnapMo — Online Vintage Digital Photobooth";
export const siteDescription =
  "Take vintage-style photos online with SnapMo, a free digital photobooth with live filters, photo strips, and downloadable pictures.";

export function getSiteUrl(productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  if (!productionUrl) return new URL("http://localhost:3000");
  return new URL(productionUrl.startsWith("http") ? productionUrl : `https://${productionUrl}`);
}

export const siteUrl = getSiteUrl();
