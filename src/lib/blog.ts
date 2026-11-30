// Published articles from the admin, made safe and ready for the blog pages.
// Same safety rules as the Thirumalai site this admin is modelled on: only simple formatting tags
// survive, links get safe attributes, and the only embeds allowed are YouTube players, rebuilt
// with fixed attributes on youtube-nocookie.com.
import { FilterXSS } from "xss";
import { blog, cmsMediaUrl, image, site } from "./site";

const WORDS_PER_MINUTE = 200;

/** Rebuilds a YouTube player URL with fixed, safe parameters; null for anything else. */
function youtubeEmbedSrc(src: string): string | null {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  if (!["www.youtube.com", "youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)) return null;
  const id = url.pathname.match(/^\/embed\/([A-Za-z0-9_-]{11})$/)?.[1];
  if (!id) return null;
  const start = Number.parseInt(url.searchParams.get("start") ?? "", 10);
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0${start > 0 ? `&start=${start}` : ""}`;
}

const escapeAttr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function sanitize(html: string): string {
  let iframeOpen = false;
  const filter = new FilterXSS({
    whiteList: {
      p: [], br: [], h2: [], h3: [], h4: [], strong: [], b: [], em: [], i: [], u: [], s: [],
      a: ["href", "target", "title"],
      ul: [], ol: [], li: [], blockquote: [], hr: [], code: [], pre: [], figure: [], figcaption: [],
      img: ["src", "alt", "width", "height", "title"],
      table: [], thead: [], tbody: [], tr: [], th: ["colspan", "rowspan"], td: ["colspan", "rowspan"],
      div: [],
    },
    stripIgnoreTag: true,
    stripIgnoreTagBody: ["script", "style"],
    onTag(tag, raw, options) {
      if (tag === "h1") return options.isClosing ? "</h2>" : "<h2>";
      if (tag === "iframe") {
        if (options.isClosing) {
          const close = iframeOpen ? "</iframe>" : "";
          iframeOpen = false;
          return close;
        }
        const src = youtubeEmbedSrc(raw.match(/\ssrc\s*=\s*"([^"]*)"/i)?.[1] ?? "");
        iframeOpen = Boolean(src);
        return src
          ? `<iframe src="${escapeAttr(src)}" title="YouTube video" width="640" height="360" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin">`
          : "";
      }
      return undefined;
    },
    onTagAttr(tag, name, value) {
      // The editor marks video boxes with data-youtube-video; they become the site's video frame.
      if (tag === "div" && name === "data-youtube-video") return 'class="video-embed"';
      if (tag === "a" && name === "target") return value === "_blank" ? 'target="_blank" rel="noopener noreferrer"' : "";
      if (tag === "a" && name === "href" && !/^(https?:|mailto:|tel:|\/|#)/i.test(value.trim())) return "";
      if (tag === "img" && name === "src" && !/^https:\/\//i.test(value.trim())) return "";
      return undefined;
    },
  });
  return filter
    .process(html)
    .replace(/<img(?![^>]*\ssrc=)[^>]*>/g, "") // an image whose address was refused
    .replace(/<img /g, '<img loading="lazy" decoding="async" ')
    .replace(/<div class="video-embed">\s*<\/div>/g, ""); // a rejected (non-YouTube) embed leaves an empty box
}

const plainText = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  cover: { src: string; width: number; height: number; alt: string } | null;
  ogImage: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  tags: string[];
  authorName: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  noindex: boolean;
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

/** Published articles (newest first) and the categories that have at least one. */
export function blogData(): { posts: Post[]; categories: Category[] } {
  const { posts: raw, categories: rawCategories } = blog();
  const categoryName = Object.fromEntries(rawCategories.map((c: any) => [c.slug, c.name]));
  const posts: Post[] = raw.map((p: any) => {
    const html = sanitize(p.contentHtml || "");
    const words = plainText(html).split(/\s+/).filter(Boolean).length;
    const cover = p.coverMediaId
      ? { src: cmsMediaUrl(p.coverMediaId), ...dims(p.coverMediaId), alt: p.coverAlt || image(p.coverMediaId).alt || "" }
      : null;
    return {
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt || "",
      contentHtml: html,
      cover,
      ogImage: p.ogMediaId || p.coverMediaId || null,
      categorySlug: p.categorySlug || null,
      categoryName: p.categorySlug ? categoryName[p.categorySlug] ?? null : null,
      tags: Array.isArray(p.tags) ? p.tags : [],
      authorName: p.authorName || site.name,
      publishedAt: p.publishedAt,
      updatedAt: p.updatedAt,
      readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
      seoTitle: p.seoTitle || "",
      seoDescription: p.seoDescription || "",
      canonicalUrl: p.canonicalUrl || "",
      noindex: Boolean(p.noindex),
    };
  });
  const used = new Set(posts.map((p) => p.categorySlug).filter(Boolean));
  const categories = rawCategories.filter((c: any) => used.has(c.slug));
  return { posts, categories };
}

function dims(id: string) {
  const { w, h } = image(id);
  return { width: w, height: h };
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}
