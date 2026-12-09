import { toTagKey } from './tags';
import { compareTopicOrder } from './topics';

/**
 * Minimal shape the selector needs. Kept decoupled from `CollectionEntry<'essay'>`
 * so the ranking rules stay unit-testable without loading `astro:content`.
 */
export type RelatedCandidate = {
  slug: string;
  title: string;
  tags: readonly string[];
  date: Date;
};

export type RelatedEssay = {
  slug: string;
  title: string;
  date: Date;
  /** Tag label shared with the current essay, or `null` for recency fallbacks. */
  sharedTag: string | null;
};

const byDateDesc = (a: RelatedCandidate, b: RelatedCandidate) => b.date.valueOf() - a.date.valueOf();

const toKeySet = (tags: readonly string[]) => {
  const keys = new Set<string>();
  for (const tag of tags) {
    const key = toTagKey(tag);
    if (key) keys.add(key);
  }
  return keys;
};

/**
 * Posts related to `current`, ranked by how many tags they share with it
 * (ties broken by recency). When fewer than `limit` posts share a tag, the list
 * is topped up with the most recent remaining posts, marked `sharedTag: null`
 * so the UI can label them as recent rather than related. Slugs in `exclude`
 * (e.g. the prev/next neighbours already linked on the page) are never picked.
 */
export function selectRelatedEssays(
  current: RelatedCandidate,
  candidates: readonly RelatedCandidate[],
  limit = 3,
  exclude: readonly string[] = []
): RelatedEssay[] {
  if (limit <= 0) return [];

  const excluded = new Set(exclude);
  const others = candidates.filter(
    (candidate) => candidate.slug !== current.slug && !excluded.has(candidate.slug)
  );
  const currentKeys = toKeySet(current.tags);

  const scored = others
    .map((candidate) => {
      const shared = candidate.tags.filter((tag) => currentKeys.has(toTagKey(tag)));
      return { candidate, shared: [...shared].sort(compareTopicOrder) };
    })
    .filter((item) => item.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length || byDateDesc(a.candidate, b.candidate));

  const related: RelatedEssay[] = scored.slice(0, limit).map((item) => ({
    slug: item.candidate.slug,
    title: item.candidate.title,
    date: item.candidate.date,
    sharedTag: item.shared[0] ?? null
  }));

  if (related.length >= limit) return related;

  const used = new Set(related.map((item) => item.slug));
  const fallback = [...others]
    .filter((candidate) => !used.has(candidate.slug))
    .sort(byDateDesc)
    .slice(0, limit - related.length)
    .map((candidate) => ({
      slug: candidate.slug,
      title: candidate.title,
      date: candidate.date,
      sharedTag: null
    }));

  return [...related, ...fallback];
}
