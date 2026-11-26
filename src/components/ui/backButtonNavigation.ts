export function shouldShowBackButton(pathname: string) {
  return getBackDestination(pathname) !== null;
}

export function getBackDestination(pathname: string): string | null | undefined {
  if (pathname === "/") return null;
  if (pathname === "/strip") return "/";
  if (pathname === "/strip/camera") return "/strip";
  if (pathname === "/strip/collect") return "/strip/camera";
  return undefined;
}
