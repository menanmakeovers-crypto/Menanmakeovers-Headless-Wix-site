// Whether the website is reading the admin's content, for the admin dashboard's
// "Public website" card. Contains no content and no secrets.
import type { APIRoute } from "astro";
import { cmsStatus, loadCms } from "../lib/cms";

export const GET: APIRoute = async () => {
  await loadCms();
  return new Response(JSON.stringify({ ...cmsStatus(), checkedAt: new Date().toISOString() }), {
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" },
  });
};
