// The page to open after login. It must be a page of our own site.
export function nextPage(next: string | null) {
  const home = "/dashboard";
  const site = window.location.origin;

  if (!next || !URL.canParse(next, site)) return home;
  const url = new URL(next, site);
  return url.origin === site ? url.href : home;
}
