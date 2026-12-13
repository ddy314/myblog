import { joinSiteUrl } from "~/utils/seo";

interface SitemapEntry {
  loc: string;
  lastmod?: string;
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

async function loadPostEntries(
  event: Parameters<typeof queryCollection>[0],
  siteUrl: string,
  baseURL: string,
) {
  const posts = await queryCollection(event, "posts")
    .select("path", "date")
    .all();

  return posts
    .map(
      (post) =>
        ({
          loc: joinSiteUrl(siteUrl, post.path, baseURL),
          lastmod: post.date,
        }) satisfies SitemapEntry,
    )
    .filter((entry) => entry.loc);
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const siteUrl = config.public.siteUrl;
  const baseURL = config.app.baseURL;

  const staticEntries: SitemapEntry[] = ["/", "/posts", "/codex-2026", "/about"]
    .map((pathname) => ({
      loc: joinSiteUrl(siteUrl, pathname, baseURL),
    }))
    .filter((entry) => entry.loc);

  const postEntries = await loadPostEntries(event, siteUrl, baseURL);
  const urls = [...staticEntries, ...postEntries];

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((entry) => {
      const lines = [`<url><loc>${escapeXml(entry.loc)}</loc>`];

      if (entry.lastmod) {
        lines.push(`<lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
      }

      lines.push("</url>");
      return lines.join("");
    }),
    "</urlset>",
  ].join("\n");

  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
    },
  });
});
