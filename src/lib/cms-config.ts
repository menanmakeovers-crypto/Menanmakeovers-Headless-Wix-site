// Address of the Menan Makeovers CMS API (the admin's Cloudflare Worker, cms/worker).
// Empty = the admin isn't connected: the website shows its built-in content.
const LIVE_CMS_API_URL = "https://menan-cms-api.menan-cms-api.workers.dev";

// For local testing only: PUBLIC_CMS_API_URL=http://127.0.0.1:8787 points the site at a local API.
export const CMS_API_URL = ((import.meta.env.PUBLIC_CMS_API_URL as string | undefined) || LIVE_CMS_API_URL).replace(/\/$/, "");
