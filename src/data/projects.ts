import { toSafeHttpUrl } from '../utils/format';

/**
 * Phase-1 project card data. Fields deliberately mirror the future Phase-2
 * `project` content-collection frontmatter (name / description / repo / live /
 * stack / date) so migration is a lift-and-shift. `slug` is a stable key used
 * for list rendering and future detail routes.
 */
// Project pillar is a manual display LABEL on a card, intentionally independent
// from `lib/pillars.ts`'s essay-derived `Pillar` (which is inferred from a
// guide's badge). They share values today but are unrelated types — do not dedupe.
export type Pillar = 'cloud' | 'ai';

export type Project = {
  slug: string;
  name: string;
  description: string;
  repo: string | null;
  live: string | null;
  stack: readonly string[];
  date: string;
  architecture: string | null;
  pillar: Pillar | null;
  /** Slug of the blog guide that writes this project up (`/blog/<slug>/`). */
  writeup: string | null;
  /** What was added beyond the guided build, e.g. "Rebuilt in Terraform". */
  extension: string | null;
  /** Rough running cost as display text, e.g. "~$3". */
  cost: string | null;
};

export type ProjectInput = {
  slug: string;
  name: string;
  description: string;
  repo?: string | null;
  live?: string | null;
  stack?: readonly string[];
  date: string;
  architecture?: string | null;
  pillar?: Pillar | null;
  writeup?: string | null;
  extension?: string | null;
  cost?: string | null;
};

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Accept only `https://` URLs (like bits image sources reject http/relative/data). */
export const normalizeProjectUrl = (value: string): string | null => {
  const safe = toSafeHttpUrl(value);
  return safe.startsWith('https://') ? safe : null;
};

export const isProjectUrl = (value: string): boolean => normalizeProjectUrl(value) !== null;

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const normalizeOptionalUrl = (field: string, value: string | null | undefined): string | null => {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') {
    throw new Error(`Project ${field} must be an https URL string or omitted.`);
  }
  const normalized = normalizeProjectUrl(value);
  if (!normalized) {
    throw new Error(`Project ${field} must be an https:// URL, received ${JSON.stringify(value)}.`);
  }
  return normalized;
};

const PILLARS: readonly Pillar[] = ['cloud', 'ai'];

/**
 * Normalize an architecture diagram image path. Accepts either an `https://`
 * URL or a site-relative `/public/**` path (`/`-rooted, no `..`, no scheme,
 * no query/fragment) — mirroring the local-image rules in `utils/image-source`
 * and `utils/format`. Rejects http/protocol-relative/data/empty. Returns null
 * for absent/null; throws on a present-but-invalid value.
 */
const normalizeArchitecture = (
  slug: string,
  value: string | null | undefined
): string | null => {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') {
    throw new Error(
      `Project "${slug}" architecture must be an https:// URL or a /public relative path, received ${JSON.stringify(value)}.`
    );
  }
  const trimmed = value.trim();

  const httpsNormalized = normalizeProjectUrl(trimmed);
  if (httpsNormalized) return httpsNormalized;

  // Normalize backslashes to `/` first (parity with `utils/image-source`) so a
  // `\`-based traversal like `/images\..\x` is caught by the `..` check below.
  const slashed = trimmed.replace(/\\/g, '/');
  const isRootRelative =
    slashed.startsWith('/')
    && !slashed.startsWith('//')
    && !/(^|\/)\.\.(?:\/|$)/.test(slashed)
    && !/[A-Za-z]+:/.test(slashed)
    && !slashed.includes('?')
    && !slashed.includes('#');
  if (isRootRelative) return slashed;

  throw new Error(
    `Project "${slug}" architecture must be an https:// URL or a /public relative path, received ${JSON.stringify(value)}.`
  );
};

const normalizePillar = (slug: string, value: Pillar | null | undefined): Pillar | null => {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string' || !PILLARS.includes(value as Pillar)) {
    throw new Error(
      `Project "${slug}" pillar must be 'cloud', 'ai', or omitted, received ${JSON.stringify(value)}.`
    );
  }
  return value as Pillar;
};

/**
 * Normalize a write-up reference: the slug of a blog guide, not a URL, so the
 * link follows the deployment base path. Whether the guide exists is checked
 * at build time by the projects page (this module can't read collections).
 */
const normalizeWriteup = (slug: string, value: string | null | undefined): string | null => {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string' || !SLUG_RE.test(value.trim())) {
    throw new Error(
      `Project "${slug}" writeup must be a blog guide slug (e.g. "vpc-to-terraform"), received ${JSON.stringify(value)}.`
    );
  }
  return value.trim();
};

/** Normalize optional short display text: trimmed, or null when absent. */
const normalizeOptionalText = (slug: string, field: string, value: string | null | undefined): string | null => {
  if (value === null || value === undefined) return null;
  if (!isNonEmptyString(value)) {
    throw new Error(`Project "${slug}" ${field} must be non-empty text or omitted, received ${JSON.stringify(value)}.`);
  }
  return value.trim();
};

/** Validate and normalize a single project card, throwing on any shape/URL violation. */
export const validateProject = (input: ProjectInput): Project => {
  if (!isNonEmptyString(input.slug) || !SLUG_RE.test(input.slug)) {
    throw new Error(`Project slug must be a lowercase hyphenated string, received ${JSON.stringify(input.slug)}.`);
  }
  if (!isNonEmptyString(input.name)) {
    throw new Error(`Project "${input.slug}" is missing a name.`);
  }
  if (!isNonEmptyString(input.description)) {
    throw new Error(`Project "${input.slug}" is missing a description.`);
  }
  if (!isNonEmptyString(input.date) || !DATE_ONLY_RE.test(input.date)) {
    throw new Error(`Project "${input.slug}" date must be a YYYY-MM-DD string, received ${JSON.stringify(input.date)}.`);
  }

  const stack = input.stack ?? [];
  if (!Array.isArray(stack) || !stack.every(isNonEmptyString)) {
    throw new Error(`Project "${input.slug}" stack must be an array of non-empty strings.`);
  }

  return {
    slug: input.slug,
    name: input.name.trim(),
    description: input.description.trim(),
    repo: normalizeOptionalUrl('repo', input.repo),
    live: normalizeOptionalUrl('live', input.live),
    stack: stack.map((item) => item.trim()),
    date: input.date,
    architecture: normalizeArchitecture(input.slug, input.architecture),
    pillar: normalizePillar(input.slug, input.pillar),
    writeup: normalizeWriteup(input.slug, input.writeup),
    extension: normalizeOptionalText(input.slug, 'extension', input.extension),
    cost: normalizeOptionalText(input.slug, 'cost', input.cost)
  };
};

export const validateProjects = (inputs: readonly ProjectInput[]): Project[] => {
  const seen = new Set<string>();
  return inputs.map((input) => {
    const project = validateProject(input);
    if (seen.has(project.slug)) {
      throw new Error(`Duplicate project slug "${project.slug}".`);
    }
    seen.add(project.slug);
    return project;
  });
};

// Seed data. The first entry is this site itself and leads the grid; the second
// is a stand-in card to replace with the next real project (add `repo` / `live`
// https URLs, `writeup` = its blog guide slug, and a diagram under
// public/images/projects/ when it ships).
const PROJECT_SEED: readonly ProjectInput[] = [
  {
    slug: 'personal-site',
    name: 'This website',
    description:
      'A static Astro site for cloud-engineering guides: content collections, a local-only admin console, self-hosted fonts and a token-driven Deep Teal design system.',
    repo: null,
    live: 'https://edemdumenu.com/',
    stack: ['Astro', 'TypeScript', 'CSS'],
    date: '2026-07-07',
    pillar: 'cloud',
    architecture: null
  },
  {
    slug: 'next-project',
    name: 'Next project',
    description:
      'The next build goes here, with its repository, live link and an architecture diagram once it ships.',
    repo: null,
    stack: ['TypeScript'],
    date: '2026-06-01'
  }
];

export const projects: readonly Project[] = validateProjects(PROJECT_SEED);
