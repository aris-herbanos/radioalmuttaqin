export type Card = {
  id: string;
  title: string;
  published: string;
  content: string;
  url: string;
  href?: string;
  cover?: string;
  labels?: string[];
  authorName?: string;
};
export function mergePosts(local: Card[], archive: Card[]) {
  return [...local, ...archive].sort(
    (a, b) => Date.parse(b.published) - Date.parse(a.published),
  );
}
export function articlePath(slug: string) {
  return "/blog/artikel/" + encodeURIComponent(slug);
}
export function visibleAt(date: string, now: number) {
  return Date.parse(date) <= now;
}
