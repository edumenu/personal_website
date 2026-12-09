import { describe, expect, it } from 'vitest';
import { selectRelatedEssays, type RelatedCandidate } from '../src/lib/related-essays';

const makeCandidate = (
  slug: string,
  tags: string[],
  isoDate: string,
  title = slug
): RelatedCandidate => ({
  slug,
  title,
  tags,
  date: new Date(isoDate)
});

const current = makeCandidate('terraform-state-hygiene', ['Terraform', 'IAM'], '2026-03-18');

describe('selectRelatedEssays', () => {
  it('ranks posts by shared tag count, then recency', () => {
    const candidates = [
      current,
      makeCandidate('one-shared-new', ['IAM'], '2026-03-01'),
      makeCandidate('two-shared-old', ['Terraform', 'IAM'], '2025-01-01'),
      makeCandidate('one-shared-old', ['Terraform'], '2024-01-01')
    ];

    expect(selectRelatedEssays(current, candidates).map((item) => item.slug)).toEqual([
      'two-shared-old',
      'one-shared-new',
      'one-shared-old'
    ]);
  });

  it('never includes the current post', () => {
    const candidates = [current, makeCandidate('other', ['IAM'], '2026-01-01')];

    expect(selectRelatedEssays(current, candidates).map((item) => item.slug)).toEqual(['other']);
  });

  it('reports the shared tag, in canonical topic order when several match', () => {
    const candidates = [current, makeCandidate('both', ['IAM', 'Terraform'], '2026-01-01')];

    const [related] = selectRelatedEssays(current, candidates);
    expect(related?.sharedTag).toBeTruthy();
    expect(current.tags).toContain(related?.sharedTag);
  });

  it('matches tags case- and spacing-insensitively via the tag-key contract', () => {
    const withSpacedTag = makeCandidate('study', ['Study Process'], '2026-04-01');
    const candidates = [withSpacedTag, makeCandidate('other', ['study process'], '2026-02-01')];

    const [related] = selectRelatedEssays(withSpacedTag, candidates);
    expect(related?.slug).toBe('other');
    expect(related?.sharedTag).toBe('study process');
  });

  it('tops up with the most recent posts, flagged as unrelated, when tags run out', () => {
    const candidates = [
      current,
      makeCandidate('shared', ['IAM'], '2026-01-01'),
      makeCandidate('recent-unrelated', ['Storage'], '2026-02-01'),
      makeCandidate('older-unrelated', ['EC2'], '2025-02-01')
    ];

    expect(selectRelatedEssays(current, candidates)).toEqual([
      { slug: 'shared', title: 'shared', date: new Date('2026-01-01'), sharedTag: 'IAM' },
      {
        slug: 'recent-unrelated',
        title: 'recent-unrelated',
        date: new Date('2026-02-01'),
        sharedTag: null
      },
      {
        slug: 'older-unrelated',
        title: 'older-unrelated',
        date: new Date('2025-02-01'),
        sharedTag: null
      }
    ]);
  });

  it('skips excluded slugs, including from the recency top-up', () => {
    const candidates = [
      current,
      makeCandidate('shared-neighbour', ['IAM'], '2026-03-01'),
      makeCandidate('shared', ['Terraform'], '2026-01-01'),
      makeCandidate('recent-neighbour', ['EC2'], '2026-03-10'),
      makeCandidate('recent', ['Storage'], '2026-02-01')
    ];

    expect(
      selectRelatedEssays(current, candidates, 2, ['shared-neighbour', 'recent-neighbour']).map(
        (item) => item.slug
      )
    ).toEqual(['shared', 'recent']);
  });

  it('honours the limit and handles an empty corpus', () => {
    const candidates = [
      current,
      makeCandidate('a', ['IAM'], '2026-01-03'),
      makeCandidate('b', ['IAM'], '2026-01-02'),
      makeCandidate('c', ['IAM'], '2026-01-01')
    ];

    expect(selectRelatedEssays(current, candidates, 2)).toHaveLength(2);
    expect(selectRelatedEssays(current, [current])).toEqual([]);
    expect(selectRelatedEssays(current, candidates, 0)).toEqual([]);
  });
});
