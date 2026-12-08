export const SITE_BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ||
  (process.env.GITHUB_PAGES === "true" ? "/Manjurmati-High" : "");

export function withBasePath(assetPath: string): string {
  if (!assetPath.startsWith("/")) return assetPath;
  if (!SITE_BASE_PATH) return assetPath;
  if (
    assetPath === SITE_BASE_PATH ||
    assetPath.startsWith(`${SITE_BASE_PATH}/`)
  ) {
    return assetPath;
  }
  return `${SITE_BASE_PATH}${assetPath}`;
}
