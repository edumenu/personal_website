import { describe, expect, it } from 'vitest';
import {
  PILLAR_LABELS,
  PILLAR_ORDER,
  deriveGuidePillar,
  getCuratedTopics
} from '../src/lib/pillars';

describe('pillars', () => {
  it('derives the pillar from a cloud-mapped badge', () => {
    expect(deriveGuidePillar('EC2')).toBe('cloud');
    expect(deriveGuidePillar('ec2')).toBe('cloud');
    expect(deriveGuidePillar(' EC2 ')).toBe('cloud');
    expect(deriveGuidePillar('Study Process')).toBe('cloud');
  });

  it('derives the pillar from an ai-mapped badge', () => {
    expect(deriveGuidePillar('RAG')).toBe('ai');
    expect(deriveGuidePillar('llm apps')).toBe('ai');
    expect(deriveGuidePillar('Fine-Tuning')).toBe('ai');
  });

  it('returns null for empty, absent, or unmapped badges without throwing', () => {
    expect(() => deriveGuidePillar('Serverless')).not.toThrow();
    expect(deriveGuidePillar('Serverless')).toBeNull();
    expect(deriveGuidePillar('')).toBeNull();
    expect(deriveGuidePillar('   ')).toBeNull();
    expect(deriveGuidePillar(undefined)).toBeNull();
    expect(deriveGuidePillar(null)).toBeNull();
  });

  it('exposes the pillar order and display labels', () => {
    expect(PILLAR_ORDER).toEqual(['cloud', 'ai']);
    expect(PILLAR_LABELS).toEqual({ cloud: 'Cloud', ai: 'AI' });
  });

  it('returns curated topics per pillar with normalized keys', () => {
    const cloud = getCuratedTopics('cloud');
    expect(cloud.map((topic) => topic.label)).toEqual([
      'IAM',
      'VPC',
      'EC2',
      'Storage',
      'Containers',
      'Terraform',
      'Study Process'
    ]);
    expect(cloud.map((topic) => topic.key)).toEqual([
      'iam',
      'vpc',
      'ec2',
      'storage',
      'containers',
      'terraform',
      'study-process'
    ]);

    const ai = getCuratedTopics('ai');
    expect(ai.map((topic) => topic.label)).toEqual([
      'LLM Apps',
      'RAG',
      'Agents',
      'Prompting',
      'Evals',
      'Fine-Tuning'
    ]);
    expect(ai.map((topic) => topic.key)).toEqual([
      'llm-apps',
      'rag',
      'agents',
      'prompting',
      'evals',
      'fine-tuning'
    ]);

    // Every curated key must be toTagKey-normalized.
    for (const topic of [...cloud, ...ai]) {
      expect(topic.key).toBe(topic.key.normalize('NFKC').toLowerCase());
      expect(topic.key).not.toMatch(/[\s/\\?#%]/);
    }
  });

  it('returns the combined ordered list (cloud then ai) when pillar is omitted', () => {
    const combined = getCuratedTopics();
    expect(combined.map((topic) => topic.label)).toEqual([
      'IAM',
      'VPC',
      'EC2',
      'Storage',
      'Containers',
      'Terraform',
      'Study Process',
      'LLM Apps',
      'RAG',
      'Agents',
      'Prompting',
      'Evals',
      'Fine-Tuning'
    ]);
    // De-duped by key.
    const keys = combined.map((topic) => topic.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
