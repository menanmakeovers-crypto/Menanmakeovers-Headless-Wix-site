// Before every page renders: bring in what's published in the admin (see src/lib/cms.ts).
import { defineMiddleware } from "astro:middleware";
import { loadCms } from "./lib/cms";

export const onRequest = defineMiddleware(async (context, next) => {
  if (!context.url.pathname.startsWith("/_")) await loadCms();
  return next();
});
