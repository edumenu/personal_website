import { describe, expect, it } from 'vitest';
import {
  isProjectUrl,
  normalizeProjectUrl,
  projects,
  validateProject,
  type ProjectInput
} from '../src/data/projects';

const baseInput = (): ProjectInput => ({
  slug: 'demo-project',
  name: 'Demo project',
  description: 'A demo project card.',
  repo: 'https://example.com/demo',
  live: 'https://example.com/live',
  stack: ['Astro', 'AWS'],
  date: '2026-07-07'
});

describe('projects data contract', () => {
  it('validates a well-formed project card', () => {
    const project = validateProject(baseInput());
    expect(project).toEqual({
      slug: 'demo-project',
      name: 'Demo project',
      description: 'A demo project card.',
      repo: 'https://example.com/demo',
      live: 'https://example.com/live',
      stack: ['Astro', 'AWS'],
      date: '2026-07-07'
    });
  });

  it('allows optional repo/live to be omitted (normalized to null)', () => {
    const { repo: _repo, live: _live, ...withoutUrls } = baseInput();
    const project = validateProject(withoutUrls);
    expect(project.repo).toBeNull();
    expect(project.live).toBeNull();
  });

  it('rejects missing required fields', () => {
    expect(() => validateProject({ ...baseInput(), name: '' })).toThrow(/name/);
    expect(() => validateProject({ ...baseInput(), description: '  ' })).toThrow(/description/);
    expect(() => validateProject({ ...baseInput(), slug: 'Bad Slug' })).toThrow(/slug/);
    expect(() => validateProject({ ...baseInput(), date: '2026/07/07' })).toThrow(/date/);
  });

  it('accepts https repo/live and rejects non-https, relative, and empty URLs', () => {
    expect(normalizeProjectUrl('https://example.com/demo')).toBe('https://example.com/demo');
    expect(isProjectUrl('https://example.com/demo')).toBe(true);
    expect(normalizeProjectUrl('http://example.com/demo')).toBeNull();
    expect(normalizeProjectUrl('/relative/path')).toBeNull();
    expect(normalizeProjectUrl('example.com/demo')).toBeNull();
    expect(normalizeProjectUrl('')).toBeNull();

    expect(() => validateProject({ ...baseInput(), repo: 'http://example.com' })).toThrow(/repo/);
    expect(() => validateProject({ ...baseInput(), live: '/relative' })).toThrow(/live/);
  });

  it('ships seeded projects that pass validation', () => {
    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) {
      expect(project.name.length).toBeGreaterThan(0);
      expect(project.description.length).toBeGreaterThan(0);
      expect(project.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (project.repo) expect(project.repo.startsWith('https://')).toBe(true);
      if (project.live) expect(project.live.startsWith('https://')).toBe(true);
    }
  });
});
