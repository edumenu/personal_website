import { describe, expect, it } from 'vitest';
import {
  fromInlineBitsTags,
  mergeBitsPublishTagsText,
  normalizeBitsLocationInput,
  splitBitsPublishTagsText,
  toInlineBitsTags
} from '../src/components/admin/editor/bits/bits-publish-tags';

describe('bits publish tags helpers', () => {
  it('splits location tags from stored tags text for the publish strip', () => {
    expect(splitBitsPublishTagsText([
      'LOC: Shanghai',
      'photography',
      '#architecture'
    ].join('\n'))).toEqual({
      locationText: 'Shanghai',
      inlineTagsText: '#photography #architecture'
    });
  });

  it('normalizes inline hash tags, separators and accidental location tags', () => {
    expect(fromInlineBitsTags(' #photography, #architecture,  LOC:old-location   #nightscape ')).toEqual([
      'photography',
      'architecture',
      'nightscape'
    ]);
  });

  it('merges location and inline tags back into the saved tags text', () => {
    expect(mergeBitsPublishTagsText(' loc: Beijing ', ' #photography, #architecture  LOC:old-location #nightscape ')).toBe([
      'loc:Beijing',
      'photography',
      'architecture',
      'nightscape'
    ].join('\n'));
  });

  it('keeps empty input compact', () => {
    expect(normalizeBitsLocationInput(' LOC:  ')).toBe('');
    expect(toInlineBitsTags(['', '#daily', '  architecture  '])).toBe('#daily #architecture');
    expect(mergeBitsPublishTagsText('', ' LOC:old-location  #daily ')).toBe('daily');
  });
});
