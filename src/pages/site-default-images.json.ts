// The website's built-in photos, for the admin's "Website's original photo" previews:
// { "<path in defaults.json>": url, "wix:<key>": url }.
import type { APIRoute } from "astro";
import { defaultImageUrls } from "../lib/site";

export const GET: APIRoute = () =>
  new Response(JSON.stringify(defaultImageUrls()), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600",
    },
  });
