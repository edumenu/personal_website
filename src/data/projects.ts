import { toSafeHttpUrl } from '../utils/format';

/**
 * Phase-1 project card data. Fields deliberately mirror the future Phase-2
 * `project` content-collection frontmatter (name / description / repo / live /
 * stack / date) so migration is a lift-and-shift. `slug` is a stable key used
 * for list rendering and future detail routes.
 */
export type Project = {
  slug: string;
  name: string;
  description: string;
  repo: string | null;
  live: string | null;
  stack: readonly string[];
  date: string;
};

export type ProjectInput = {
  slug: string;
  name: string;
  description: string;
  repo?: string | null;
  live?: string | null;
  stack?: readonly string[];
  date: string;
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
    date: input.date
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

// PLACEHOLDER seed data — the shell matters, the content does not. Repo/live are
// obvious placeholder URLs to be replaced with real ones when the projects ship.
const PROJECT_SEED: readonly ProjectInput[] = [
  {
    slug: 'personal-site',
    name: 'This website [PLACEHOLDER]',
    description:
      'Placeholder: this personal site itself — a static Astro build. Replace with a real project entry when you are ready.',
    repo: 'https://example.com/placeholder/personal-site',
    live: 'https://example.com/placeholder/live',
    stack: ['Astro', 'TypeScript'],
    date: '2026-07-07'
  },
  {
    slug: 'placeholder-project',
    name: 'Placeholder project [PLACEHOLDER]',
    description:
      'Placeholder card demonstrating the grid with a repo link only (no live URL). Replace with a real project entry.',
    repo: 'https://example.com/placeholder/project',
    stack: ['TypeScript'],
    date: '2026-06-01'
  }
];

export const projects: readonly Project[] = validateProjects(PROJECT_SEED);
