// The blog's own sitemap: the blog home, its categories and every published article that allows
// indexing. Wix's /sitemap.xml lists the fixed pages only, so this one is submitted to Google
// Search Console separately. (Wix reserves every *-sitemap.xml path, hence the name.)
import type { APIRoute } from "astro";
import { blogData } from "../lib/blog";
import { absoluteUrl } from "../lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const GET: APIRoute = () => {
  const { posts, categories } = blogData();
  const latest = posts[0]?.updatedAt;
  const urls = [
    { loc: absoluteUrl("/blog"), lastmod: latest },
    ...categories.map((c) => ({ loc: absoluteUrl(`/blog/category/${c.slug}`), lastmod: undefined })),
    ...posts.filter((p) => !p.noindex && !p.canonicalUrl).map((p) => ({ loc: absoluteUrl(`/blog/${p.slug}`), lastmod: p.updatedAt })),
  ];
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ""}</url>`).join("\n") +
    "\n</urlset>\n";
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=600" } });
};
