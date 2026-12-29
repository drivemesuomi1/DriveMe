/**
 * The blog articles. content/blog/articles.json is the source: each entry
 * becomes a static page at /blogi/<slug>/, a line on the three blog pages and
 * a sitemap entry. To add an article, add an entry (newest first) with its
 * picture in assets/blog/, then run the build. `content` is trusted HTML:
 * p, h2-h4, lists, emphasis and links only.
 *
 * The first articles were written with Soro and copied here; that
 * subscription ended in December 2026 and nothing is fetched from it.
 */
import { readFileSync } from 'node:fs';

const list = JSON.parse(readFileSync(new URL('./blog/articles.json', import.meta.url), 'utf8'));

export const articles = list;

/** Finnish only: the articles are written and published in Finnish. */
export const articlePath = (slug) => `/blogi/${slug}/`;

/** "21.11.2026", the way a Finnish reader writes a date. */
export function fiDate(iso) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat('fi-FI', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'numeric', year: 'numeric' }).format(d);
}
