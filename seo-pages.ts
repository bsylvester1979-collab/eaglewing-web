import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { blogPosts } from "./client/src/data/blogPosts";

export const coreSeo: Record<string, [string, string]> = {
  about: ["About EagleWing | Commercial Cleaning Melbourne & Sydney", "Meet EagleWing Facility Services and learn about our commercial cleaning and facility management approach for Melbourne and Sydney workplaces."],
  technology: ["Cleaning Technology & Hygiene Audits | EagleWing", "Explore EagleWing's cleaning technology, reporting and hygiene audit approach for commercial facilities in Melbourne and Sydney."],
  contact: ["Request a Commercial Cleaning Quote | EagleWing", "Contact EagleWing Facility Services to discuss commercial cleaning in Melbourne and Sydney or request a site audit. Call 1300 362 402."],
  blog: ["Commercial Cleaning Blog | EagleWing Facility Services", "Practical articles on commercial cleaning, workplace hygiene and facility management for Melbourne and Sydney businesses."],
};

// Give direct requests their own metadata, even when JavaScript is unavailable.
export function seoPages(): Plugin {
  const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return {
    name: "eaglewing-seo-pages",
    apply: "build",
    closeBundle() {
      const output = path.resolve(import.meta.dirname, "dist/public");
      const template = fs.readFileSync(path.join(output, "index.html"), "utf8");
      const pages = [
        ...Object.entries(coreSeo).map(([route, [title, description]]) => ({ route, title, description, content: "", heading: "" })),
        ...blogPosts.map(p => ({ route: `blog/${p.slug}`, title: p.metaTitle, description: p.metaDescription, content: p.content, heading: p.title })),
      ];
      for (const page of pages) {
        const url = `https://www.eaglewing.com.au/${page.route}`;
        let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(page.title)}</title>`)
          .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escape(page.description)}" />`)
          .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
        html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_match, json) => {
          const data = JSON.parse(json);
          data["@graph"] = data["@graph"].filter((item: { "@type": string }) => item["@type"] !== "FAQPage");
          return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
        });
        html = html.replace("</head>", `<meta property="og:title" content="${escape(page.title)}" /><meta property="og:description" content="${escape(page.description)}" /><meta property="og:url" content="${url}" /></head>`);
        if (page.content) {
          html = html.replace('<div id="root"></div>', `<div id="root"></div><noscript><main><h1>${escape(page.heading)}</h1><div style="white-space:pre-wrap">${escape(page.content)}</div><p><a href="/contact">Discuss your cleaning requirements</a></p><p><a href="/blog">All articles</a></p></main></noscript>`);
        }
        const target = path.join(output, `${page.route}.html`);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, html);
      }
    },
  };
}
