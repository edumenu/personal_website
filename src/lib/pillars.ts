import { toTagKey } from './tags';

export type Pillar = 'cloud' | 'ai';

// Curated topic LABELS per pillar, in display order. Labels are author-facing; a
// topic's key reuses the tag-key normalization contract (`toTagKey`) so a topic
// key matches how the same word is keyed as a free-form tag (e.g. "Study Process"
// -> "study-process", "LLM Apps" -> "llm-apps").
//
// This is the single curation source for the two-pillar taxonomy: `topics.ts`
// derives its canonical topic list + label/order helpers from `getCuratedTopics()`,
// and a guide's pillar is derived from its `badge` via `deriveGuidePillar`.
export const PILLAR_TOPICS: Record<Pillar, readonly string[]> = {
  cloud: ['IAM', 'VPC', 'EC2', 'Storage', 'Containers', 'Terraform', 'Study Process'],
  ai: ['LLM Apps', 'RAG', 'Agents', 'Prompting', 'Evals', 'Fine-Tuning']
} as const;

// Pillar check order — first match wins, so a guide is assigned exactly one pillar.
export const PILLAR_ORDER: readonly Pillar[] = ['cloud', 'ai'];

// Display labels for pillar chips / titles.
export const PILLAR_LABELS: Record<Pillar, string> = {
  cloud: 'Cloud',
  ai: 'AI'
} as const;

export type CuratedTopic = {
  key: string;
  label: string;
};

// Per-pillar curated topics (key = toTagKey(label)), precomputed in display order.
const CURATED_TOPICS_BY_PILLAR: Record<Pillar, readonly CuratedTopic[]> = {
  cloud: PILLAR_TOPICS.cloud.map((label) => ({ key: toTagKey(label), label })),
  ai: PILLAR_TOPICS.ai.map((label) => ({ key: toTagKey(label), label }))
};

// Combined ordered list: cloud topics then ai topics, de-duped by key. Cloud leads
// so `topics.ts` keeps the same canonical order it had before this refactor.
const COMBINED_CURATED_TOPICS: readonly CuratedTopic[] = (() => {
  const combined: CuratedTopic[] = [];
  const seen = new Set<string>();
  for (const pillar of PILLAR_ORDER) {
    for (const topic of CURATED_TOPICS_BY_PILLAR[pillar]) {
      if (seen.has(topic.key)) continue;
      seen.add(topic.key);
      combined.push(topic);
    }
  }
  return combined;
})();

// The set of topic keys per pillar, used to resolve a badge to its pillar.
const TOPIC_KEYS_BY_PILLAR: Record<Pillar, ReadonlySet<string>> = {
  cloud: new Set(CURATED_TOPICS_BY_PILLAR.cloud.map((topic) => topic.key)),
  ai: new Set(CURATED_TOPICS_BY_PILLAR.ai.map((topic) => topic.key))
};

/**
 * Return the curated topics for a pillar, or the combined ordered list (cloud
 * topics then ai topics, de-duped by key) when `pillar` is omitted. Keys are
 * `toTagKey`-normalized.
 */
export function getCuratedTopics(pillar?: Pillar): readonly CuratedTopic[] {
  if (pillar === undefined) return COMBINED_CURATED_TOPICS;
  return CURATED_TOPICS_BY_PILLAR[pillar];
}

/**
 * Derive a guide's pillar from its `badge`. The badge is normalized via `toTagKey`
 * and matched against each pillar's topic keys, checking `cloud` then `ai` (first
 * match wins — one pillar per guide). An empty, absent, or unmapped badge yields
 * `null`. Never throws.
 */
export function deriveGuidePillar(badge: string | null | undefined): Pillar | null {
  if (typeof badge !== 'string') return null;
  const key = toTagKey(badge);
  if (!key) return null;
  for (const pillar of PILLAR_ORDER) {
    if (TOPIC_KEYS_BY_PILLAR[pillar].has(key)) return pillar;
  }
  return null;
}
