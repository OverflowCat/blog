import type { BlogPost } from "@/types";
import { getCollection } from "astro:content";

async function loadBlogPosts() {
	const all = (await getCollection<"blog">("blog")).sort(
		(a, b) => b.data.date.getTime() - a.data.date.getTime(),
	);
	return { all, published: all.filter((post) => post.data.draft !== true) };
}

let cachedPosts: ReturnType<typeof loadBlogPosts> | undefined;

export async function getBlogPosts(includeDrafts = false) {
	// Read the collection again in dev so Astro can supply updated entries.
	const { all, published } = await (import.meta.env.DEV
		? loadBlogPosts()
		: (cachedPosts ??= loadBlogPosts().catch((error) => {
				cachedPosts = undefined;
				throw error;
			})));
	return (includeDrafts ? all : published).slice();
}

export function resolvePostId(url: string) {
	return url
		.replace(/^(.*src\/posts)?\//, "")
		.replace(/((\/index)?\.[a-z]+?|\/)$/, "") as BlogPost["id"];
}
