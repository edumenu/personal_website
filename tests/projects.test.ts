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
  date: '2026-07-07',
  pillar: 'cloud',
  architecture: '/images/projects/demo-architecture.webp',
  writeup: 'demo-guide',
  extension: 'Rebuilt in Terraform',
  cost: '~$3'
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
      date: '2026-07-07',
      pillar: 'cloud',
      architecture: '/images/projects/demo-architecture.webp',
      writeup: 'demo-guide',
      extension: 'Rebuilt in Terraform',
      cost: '~$3'
    });
  });

  it('allows optional repo/live to be omitted (normalized to null)', () => {
    const { repo: _repo, live: _live, ...withoutUrls } = baseInput();
    const project = validateProject(withoutUrls);
    expect(project.repo).toBeNull();
    expect(project.live).toBeNull();
  });

  it('allows optional architecture/pillar to be omitted (normalized to null)', () => {
    const { architecture: _arch, pillar: _pillar, ...withoutExtras } = baseInput();
    const project = validateProject(withoutExtras);
    expect(project.architecture).toBeNull();
    expect(project.pillar).toBeNull();
  });

  it('accepts https and /root-relative architecture, rejects other forms', () => {
    expect(validateProject({ ...baseInput(), architecture: 'https://cdn.example.com/d.png' }).architecture)
      .toBe('https://cdn.example.com/d.png');
    expect(validateProject({ ...baseInput(), architecture: '/images/x.webp' }).architecture)
      .toBe('/images/x.webp');

    expect(() => validateProject({ ...baseInput(), architecture: 'http://example.com/x.png' })).toThrow(/architecture/);
    expect(() => validateProject({ ...baseInput(), architecture: 'example.com/x.png' })).toThrow(/architecture/);
    expect(() => validateProject({ ...baseInput(), architecture: '../escape.png' })).toThrow(/architecture/);
    expect(() => validateProject({ ...baseInput(), architecture: '/images/../../escape.png' })).toThrow(/architecture/);
    expect(() => validateProject({ ...baseInput(), architecture: '/images\\..\\escape.png' })).toThrow(/architecture/);
    expect(() => validateProject({ ...baseInput(), architecture: '' })).toThrow(/architecture/);
  });

  it('accepts cloud/ai pillar and rejects any other value', () => {
    expect(validateProject({ ...baseInput(), pillar: 'cloud' }).pillar).toBe('cloud');
    expect(validateProject({ ...baseInput(), pillar: 'ai' }).pillar).toBe('ai');
    expect(() => validateProject({ ...baseInput(), pillar: 'devops' as never })).toThrow(/pillar/);
  });

  it('accepts a blog slug writeup (trimmed) and rejects URLs or paths', () => {
    expect(validateProject({ ...baseInput(), writeup: ' vpc-to-terraform ' }).writeup).toBe('vpc-to-terraform');
    const { writeup: _writeup, ...withoutWriteup } = baseInput();
    expect(validateProject(withoutWriteup).writeup).toBeNull();

    expect(() => validateProject({ ...baseInput(), writeup: 'https://example.com/post' })).toThrow(/writeup/);
    expect(() => validateProject({ ...baseInput(), writeup: '/blog/vpc-to-terraform/' })).toThrow(/writeup/);
    expect(() => validateProject({ ...baseInput(), writeup: 'VPC To Terraform' })).toThrow(/writeup/);
    expect(() => validateProject({ ...baseInput(), writeup: '' })).toThrow(/writeup/);
  });

  it('trims optional extension/cost text, nulls it when omitted, rejects blanks', () => {
    expect(validateProject({ ...baseInput(), extension: '  Multi-AZ + DR plan ' }).extension).toBe('Multi-AZ + DR plan');
    const { extension: _extension, cost: _cost, ...withoutText } = baseInput();
    const project = validateProject(withoutText);
    expect(project.extension).toBeNull();
    expect(project.cost).toBeNull();

    expect(() => validateProject({ ...baseInput(), extension: '   ' })).toThrow(/extension/);
    expect(() => validateProject({ ...baseInput(), cost: '' })).toThrow(/cost/);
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
      if (project.architecture) {
        expect(
          project.architecture.startsWith('https://') || project.architecture.startsWith('/')
        ).toBe(true);
      }
      if (project.pillar) expect(['cloud', 'ai']).toContain(project.pillar);
    }
  });
});
