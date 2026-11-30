// Content and URL helpers shared by every page.
//
// The website's text and photos come from two layers:
//   1. Built-in content: src/content/defaults.json (page by page) and site.json (business details,
//      the Wix photo library).
//   2. Changes saved in the admin (admin.menanmakeovers.com): src/lib/cms.ts loads them before
//      each page renders and calls applyCms(), which rebuilds `site`, `content` and the page
//      content below. Without the admin (or if it can't be reached) the built-in content shows.
//
// defaults.json is mirrored in the admin (cms/admin/src/lib/website-defaults.json). Keep both
// files identical.
import data from "../data/site.json";
import DEFAULTS from "../content/defaults.json";
import { CMS_API_URL } from "./cms-config";

type WixImage = { id: string; w: number; h: number; alt: string };
type CmsMedia = { id: string; mime: string; width: number | null; height: number | null; alt: string };
type Json = any;

const WIX_IMAGES = data.images as Record<string, WixImage>;
const isObject = (v: unknown): v is Record<string, Json> => !!v && typeof v === "object" && !Array.isArray(v);

/** Business details and links. Updated in place from the admin's Site settings. */
export const site: Json = structuredClone(data.site);
/** Packages, team, reviews, photos… in the shape the components use. Rebuilt by applyCms(). */
export const content: Json = {};

let pages: Json = {};
let cms: Json = null;
let cmsMedia: Record<string, CmsMedia> = {};

// ---------------------------------------------------------------------------
// Merging saved content over the built-in content. Same rules as the admin's form
// (cms/admin/src/lib/websiteSchema.js) and the Thirumalai site this admin is modelled on:
// empty text keeps the built-in text; a saved list replaces the built-in list as a whole;
// an empty photo keeps the built-in photo for that position.

function blank(def: Json): Json {
  if (Array.isArray(def)) return [];
  if (isObject(def)) return Object.fromEntries(Object.entries(def).map(([k, v]) => [k, blank(v)]));
  return typeof def === "string" ? "" : def;
}

function mergeContent(def: Json, saved: Json): Json {
  if (Array.isArray(def)) {
    if (!Array.isArray(saved)) return structuredClone(def);
    const items = saved.filter((s) => !(typeof s === "string" && !s.trim()));
    if (!isObject(def[0])) return items.filter((s) => typeof s === "string");
    return items.map((s, i) => mergeItem(blank(def[0]), s, def[i]));
  }
  if (isObject(def)) {
    const src = isObject(saved) ? saved : {};
    const out: Json = {};
    for (const key of Object.keys(def)) {
      if (key === "image") out.image = (typeof src.image === "string" && src.image) || def.image;
      else out[key] = mergeContent(def[key], src[key]);
    }
    return out;
  }
  if (typeof def === "string") return typeof saved === "string" && saved.trim() ? saved : def;
  return saved ?? def;
}

/** One saved list item: its own text (even if empty), the built-in photo for its position if it has none. */
function mergeItem(shape: Json, saved: Json, defItem: Json): Json {
  const src = isObject(saved) ? saved : {};
  const out: Json = {};
  for (const [key, d] of Object.entries(shape)) {
    const v = src[key];
    if (key === "image") out.image = (typeof v === "string" && v) || defItem?.image || "";
    else if (Array.isArray(d)) out[key] = Array.isArray(v) ? v.filter((s) => typeof s === "string" && s.trim()) : [];
    else if (typeof d === "string") out[key] = typeof v === "string" ? v : "";
    else out[key] = typeof v === typeof d ? v : d;
  }
  return out;
}

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-") || "item";

/** Keeps anchors unique even when two items share a name. */
function withSlugs<T extends { slug?: string; name: string }>(items: T[]): (T & { slug: string })[] {
  const seen = new Set<string>();
  return items.map((it) => {
    let slug = it.slug || slugify(it.name);
    for (let n = 2; seen.has(slug); n++) slug = `${it.slug || slugify(it.name)}-${n}`;
    seen.add(slug);
    return { ...it, slug };
  });
}

/** Business details from the admin's Site settings over the built-in ones. */
function applyOrganization(org: Json) {
  Object.assign(site, structuredClone(data.site));
  if (!isObject(org)) return;
  const text = (k: string) => (typeof org[k] === "string" ? org[k].trim() : "");
  if (text("name")) site.name = text("name");
  if (text("phone")) {
    site.phoneDisplay = text("phone");
    site.phoneE164 = text("phone").replace(/[^\d+]/g, "");
  }
  if (text("whatsapp")) site.whatsapp = text("whatsapp").replace(/\D/g, "");
  if (text("email")) site.email = text("email");
  const address = { ...site.address };
  if (text("streetAddress")) address.street = text("streetAddress");
  if (text("locality")) address.locality = text("locality");
  if (text("region")) address.region = text("region");
  if (text("postalCode")) address.postalCode = text("postalCode");
  site.address = address;
  site.addressLine = `${address.street}, ${address.locality}, ${address.region} ${address.postalCode}`;
  if (text("mapsUrl")) site.mapsUrl = site.reviewsUrl = text("mapsUrl");
  if (text("instagram")) site.instagramUrl = text("instagram");
  site.youtubeUrl = text("youtube");
  site.facebookUrl = text("facebook");
}

/** Rebuilds everything from the admin's published content (null = built-in content only). */
export function applyCms(next: Json) {
  cms = next;
  cmsMedia = Object.fromEntries(((next?.media ?? []) as CmsMedia[]).map((m) => [m.id, m]));
  const saved = isObject(next?.siteContent) ? next.siteContent : {};
  pages = Object.fromEntries(Object.keys(DEFAULTS).map((k) => [k, mergeContent((DEFAULTS as Json)[k], saved[k])]));
  applyOrganization(next?.settings?.organization);

  const { home, packages, portfolio, about } = pages;
  site.googleRating = home.reviews.rating;
  Object.assign(content, {
    images: WIX_IMAGES,
    services: withSlugs(home.services.items),
    homeGallery: home.portfolio.photos.map((p: Json) => p.image).filter(Boolean),
    portfolio: portfolio.gallery.photos.map((p: Json) => p.image).filter(Boolean),
    reviews: home.reviews.items,
    bridal: withSlugs(packages.bridal.items),
    groom: withSlugs(packages.groom.items),
    bridesmaids: withSlugs(packages.bridesmaids.items),
    bridalCompare: packages.compare.rows.map((r: Json) => ({ label: r.label, values: r.values.map((v: string) => v || null) })),
    team: about.team.items.map((p: Json) => ({ name: p.name, role: p.role, skills: p.skills, about: "", photo: p.image })),
    founder: { name: about.founder.name, role: about.founder.role, bio: about.founder.bio, photo: about.founder.image },
  });
}
applyCms(null);

/** Text and photos for one page: home, packages, portfolio, about, contact, booking or footer. */
export function page(key: keyof typeof DEFAULTS): Json {
  return pages[key];
}

/** The admin's SEO for one page (empty fields mean "use the page's own"). */
export function pageSeo(key: string): { title: string; description: string; ogImage: string; noindex: boolean } {
  const p = cms?.pages?.[key] ?? {};
  return { title: p.title ?? "", description: p.description ?? "", ogImage: p.ogMediaId ?? "", noindex: Boolean(p.noindex) };
}

export function seoDefaults(): Json {
  return cms?.settings?.seo_defaults ?? {};
}

/** Published articles and categories (empty when the admin isn't connected). */
export function blog(): { posts: Json[]; categories: Json[] } {
  return { posts: cms?.posts ?? [], categories: cms?.categories ?? [] };
}

// ---------------------------------------------------------------------------
// Photos. A photo reference is either a Wix photo ("wix:<key>" or "<key>", a key of site.json
// `images`, resized by Wix) or the id of a photo uploaded in the admin (served by the CMS API).

const wixKey = (ref: string) => (ref.startsWith("wix:") ? ref.slice(4) : ref);

export function isCmsImage(ref: string): boolean {
  return !WIX_IMAGES[wixKey(ref)];
}

export function image(ref: string): { w: number; h: number; alt: string } {
  const wix = WIX_IMAGES[wixKey(ref)];
  if (wix) return wix;
  const m = cmsMedia[ref];
  return { w: m?.width || 1200, h: m?.height || 1500, alt: m?.alt ?? "" };
}

export function cmsMediaUrl(id: string): string {
  return `${CMS_API_URL}/api/public/media/${encodeURIComponent(id)}`;
}

/** Wix media URL resized server-side; Wix serves AVIF/WebP to browsers that accept them. */
/** `align` picks which part of the photo a crop keeps: "t" keeps the top, so faces stay in frame. */
export function imageUrl(ref: string, w: number, h: number, mode: "fill" | "fit" = "fill", align: "c" | "t" = "c"): string {
  const key = wixKey(ref);
  const wix = WIX_IMAGES[key];
  if (!wix) return cmsMediaUrl(ref);
  return `https://static.wixstatic.com/media/${wix.id}/v1/${mode}/w_${w},h_${h},al_${align},q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/${key}.jpg`;
}

/** Height that keeps the photo's own aspect ratio at a given width. */
export function naturalHeight(ref: string, w: number): number {
  const img = image(ref);
  return Math.round((w * img.h) / img.w);
}

export function whatsappUrl(text: string = site.waGreeting): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function askPriceUrl(packageName: string): string {
  return whatsappUrl(`Hi Menan Makeovers, could you share the price of the ${packageName} package? My wedding date is `);
}

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

/** Every built-in photo, by its path in defaults.json and by its "wix:<key>" reference, as a
 *  preview URL. Published at /site-default-images.json for the admin's "original photo" previews. */
export function defaultImageUrls(): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (v: Json, path: string) => {
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}.${i}`));
    else if (isObject(v)) for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
    else if (typeof v === "string" && v.startsWith("wix:") && path.endsWith(".image")) out[path] = imageUrl(v, 400, 500);
  };
  walk(DEFAULTS, "");
  for (const key of Object.keys(WIX_IMAGES)) out[`wix:${key}`] = imageUrl(key, 400, 500);
  return out;
}
