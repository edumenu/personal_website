import { getCuratedTopics } from './pillars';
import { toTagKey } from './tags';

export type Topic = {
  key: string;
  label: string;
};

// Canonical (pinned) topics in display order, DERIVED from the single curation
// source in `pillars.ts` (`getCuratedTopics()` — the combined cloud-then-ai list).
// Labels are author-facing; keys reuse the tag-key normalization contract
// (`toTagKey`) so a topic key matches how the same word is keyed as a free-form tag
// (e.g. "Study Process" -> "study-process").
//
// These pinned topics lead the tag list in a fixed order; any other free-form tag
// is treated as "unknown" and sorts alphabetically after them. An empty curated
// list falls back to a purely alphabetical tag list.
export const CANONICAL_TOPICS: readonly Topic[] = getCuratedTopics().map((topic) => ({
  key: topic.key,
  label: topic.label
}));

// Unknown tags sort AFTER every canonical topic. Using the list length keeps the
// sentinel finite so stable sorts preserve the relative order of unknown tags.
export const UNKNOWN_TOPIC_ORDER = CANONICAL_TOPICS.length;

const TOPIC_BY_KEY = new Map<string, Topic>(CANONICAL_TOPICS.map((topic) => [topic.key, topic]));
const TOPIC_INDEX_BY_KEY = new Map<string, number>(
  CANONICAL_TOPICS.map((topic, index) => [topic.key, index])
);

const TOPIC_LABEL_COLLATOR = new Intl.Collator('en', { sensitivity: 'variant', numeric: true });

/** Look up a canonical topic by tag/key, or `null` when the tag is not canonical. */
export function findTopic(tagOrKey: string): Topic | null {
  return TOPIC_BY_KEY.get(toTagKey(tagOrKey)) ?? null;
}

export function isCanonicalTopic(tagOrKey: string): boolean {
  return TOPIC_BY_KEY.has(toTagKey(tagOrKey));
}

/**
 * Resolve a display label for a tag/key: the canonical label when known,
 * otherwise the input is returned unchanged (unknown tags keep their own label).
 */
export function resolveTopicLabel(tagOrKey: string): string {
  return TOPIC_BY_KEY.get(toTagKey(tagOrKey))?.label ?? tagOrKey;
}

/**
 * Canonical ordering index for a tag/key. Canonical topics return their display
 * position; unknown tags return `UNKNOWN_TOPIC_ORDER` so they sort after all
 * canonical topics without throwing.
 */
export function getTopicIndex(tagOrKey: string): number {
  return TOPIC_INDEX_BY_KEY.get(toTagKey(tagOrKey)) ?? UNKNOWN_TOPIC_ORDER;
}

/** Comparator that orders tag labels by canonical topic order, then alphabetically. */
export function compareTopicOrder(a: string, b: string): number {
  const indexDelta = getTopicIndex(a) - getTopicIndex(b);
  if (indexDelta !== 0) return indexDelta;
  return TOPIC_LABEL_COLLATOR.compare(a, b);
}

/** Sort a list of tag labels by canonical topic order (unknown tags trail, stable). */
export function sortTopicLabels(labels: readonly string[]): string[] {
  return [...labels].sort(compareTopicOrder);
}
