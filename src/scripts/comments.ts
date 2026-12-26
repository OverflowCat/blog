import { getCollection, type CollectionEntry } from "astro:content";

export type TransformedComment = CollectionEntry<"comments"> & { slug: string };

function getCommentSlug(id: string) {
  return id.split("/").slice(0, -1).join("/");
}

async function loadComments(slug?: string): Promise<TransformedComment[]> {
  const entries = await getCollection(
    "comments",
    slug === undefined ? undefined : (entry) => getCommentSlug(entry.id) === slug,
  );
  return entries
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .map((entry) => ({ ...entry, slug: slug ?? getCommentSlug(entry.id) }));
}

async function loadCommentIndex() {
  const all = await loadComments();
  return { all, bySlug: Map.groupBy(all, (comment) => comment.slug) };
}

let cachedCommentIndex: ReturnType<typeof loadCommentIndex> | undefined;

function getCommentIndex() {
  return (cachedCommentIndex ??= loadCommentIndex().catch((error) => {
    cachedCommentIndex = undefined;
    throw error;
  }));
}

export async function getComments(slug: string) {
  if (import.meta.env.DEV) return loadComments(slug);
  const { bySlug } = await getCommentIndex();
  return bySlug.get(slug)?.slice() ?? [];
}

export async function getAllComments() {
  if (import.meta.env.DEV) return loadComments();
  const { all } = await getCommentIndex();
  return all.slice();
}
