// Brochures open after an email check (Robert, 2026-12-02).
//
// The brands and categories on /catalog stay public. A brochure itself -- its
// pages, PDF, photos and logos -- is served by OA on brochures.sutongctr.com,
// and only with a token the visitor earns by entering a code we email them.
// The files are no longer part of this site's build at all: they live in
// private/brochures, which Amplify never publishes.
//
// Like the careers API, this is an origin of its own: nothing else of OA is
// reachable there.
export const BROCHURE_API =
  process.env.REACT_APP_BROCHURE_API ??
  "https://brochures.sutongctr.com/api/site/brochures";

/**
 * The URL of one brochure file for a verified visitor.
 *
 * `path` is the site path the brochure registry and images.json use
 * ("/brochures/synergy-mtr/page-01.webp"). `downloadName`, when given, makes
 * the server send the file as an attachment under that name -- the `download`
 * attribute is ignored on a link to another origin.
 */
export function brochureAssetUrl(path, assetToken, downloadName) {
  const rest = path.replace(/^\/brochures\//, "");
  const encoded = rest.split("/").map(encodeURIComponent).join("/");
  const q = new URLSearchParams({ t: assetToken });
  if (downloadName) q.set("dl", downloadName);
  return `${BROCHURE_API}/f/${encoded}?${q}`;
}
