import { describe, expect, it } from 'vitest';
import {
  CANONICAL_TOPICS,
  UNKNOWN_TOPIC_ORDER,
  compareTopicOrder,
  findTopic,
  getTopicIndex,
  isCanonicalTopic,
  resolveTopicLabel,
  sortTopicLabels
} from '../src/lib/topics';

describe('topics', () => {
  it('exposes the canonical topics with expected labels and keys', () => {
    expect(CANONICAL_TOPICS.map((topic) => topic.label)).toEqual([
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
    expect(CANONICAL_TOPICS.map((topic) => topic.key)).toEqual([
      'iam',
      'vpc',
      'ec2',
      'storage',
      'containers',
      'terraform',
      'study-process',
      'llm-apps',
      'rag',
      'agents',
      'prompting',
      'evals',
      'fine-tuning'
    ]);
  });

  it('resolves labels and lookups from tags or keys', () => {
    expect(resolveTopicLabel('study-process')).toBe('Study Process');
    expect(resolveTopicLabel('  Study Process  ')).toBe('Study Process');
    expect(findTopic('iam')).toEqual({ key: 'iam', label: 'IAM' });
    expect(isCanonicalTopic('EC2')).toBe(true);
    expect(isCanonicalTopic('kubernetes')).toBe(false);
  });

  it('orders canonical topics by display index', () => {
    expect(getTopicIndex('IAM')).toBe(0);
    expect(getTopicIndex('study-process')).toBe(6);
    expect(sortTopicLabels(['Terraform', 'IAM', 'Storage', 'VPC'])).toEqual([
      'IAM',
      'VPC',
      'Storage',
      'Terraform'
    ]);
  });

  it('degrades gracefully for unknown tags', () => {
    expect(() => resolveTopicLabel('Serverless')).not.toThrow();
    expect(resolveTopicLabel('Serverless')).toBe('Serverless');
    expect(findTopic('Serverless')).toBeNull();
    expect(getTopicIndex('Serverless')).toBe(UNKNOWN_TOPIC_ORDER);
    // Unknown tags sort after every canonical topic, keeping their own label.
    expect(sortTopicLabels(['Serverless', 'IAM', 'Ansible'])).toEqual([
      'IAM',
      'Ansible',
      'Serverless'
    ]);
    expect(compareTopicOrder('IAM', 'Serverless')).toBeLessThan(0);
  });
});
