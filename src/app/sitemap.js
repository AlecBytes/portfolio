import { SITE_URL } from "./metadata";

// The pages for search engines to find. The chatbot notice stays out while the chatbot is offline.
const paths = [
  "/",
  "/about",
  "/projects",
  "/projects/romnomicon",
  "/projects/aligner-tracker",
  "/projects/minpoke",
  "/resume",
  "/contact",
  "/office",
];

export default function sitemap() {
  return paths.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
