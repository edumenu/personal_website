import { describe, expect, it } from 'vitest';
import {
  LEGACY_MEMO_INTRO_LINES,
  buildMemoTocGroups,
  findFirstMemoContentHeadingOffset,
  resolveMemoRenderedSections,
  splitMemoMarkdownBody,
  splitMemoRenderedHtml
} from '../src/lib/memo-page';

describe('memo page content split', () => {
  it('treats markdown before the first H2 as editable memo intro', () => {
    const source = [
      'Time flows through us.  ',
      'Perhaps, leave a written record of those fleeting moments.',
      '',
      '## Notes from 2025',
      '',
      '### New Home',
      '',
      'On moving night I placed a small lamp on the floor.'
    ].join('\n');

    expect(splitMemoMarkdownBody(source)).toEqual({
      introMarkdown: [
        'Time flows through us.  ',
        'Perhaps, leave a written record of those fleeting moments.',
        '',
        ''
      ].join('\n'),
      contentMarkdown: [
        '## Notes from 2025',
        '',
        '### New Home',
        '',
        'On moving night I placed a small lamp on the floor.'
      ].join('\n'),
      hasBodyIntro: true
    });
  });

  it('keeps legacy intro available when the memo body starts with a content H2', () => {
    const source = ['## Notes from 2025', '', '### New Home', '', 'Body text'].join('\n');

    expect(splitMemoMarkdownBody(source)).toEqual({
      introMarkdown: '',
      contentMarkdown: source,
      hasBodyIntro: false
    });
    expect(LEGACY_MEMO_INTRO_LINES).toContain('Time flows through us like wind through a corridor.');
  });

  it('ignores H2 markers inside fenced code when locating the content body', () => {
    const source = [
      'Opening note.',
      '',
      '```markdown',
      '## Not a real heading',
      '```',
      '',
      '## Notes from 2025'
    ].join('\n');

    expect(findFirstMemoContentHeadingOffset(source)).toBe(source.lastIndexOf('## Notes from 2025'));
    expect(splitMemoMarkdownBody(source).introMarkdown).toContain('## Not a real heading');
  });

  it('splits rendered html using the first rendered H2 boundary', () => {
    const rendered = [
      '<p>Time flows through us.<br>',
      'Perhaps, leave a written record of those fleeting moments.</p>',
      '<h2 id="notes-from-2025">Notes from 2025</h2>',
      '<p>Body text</p>'
    ].join('\n');

    expect(splitMemoRenderedHtml(rendered, true, [{ depth: 2, slug: 'notes-from-2025' }])).toEqual({
      introHtml: [
        '<p>Time flows through us.<br>',
        'Perhaps, leave a written record of those fleeting moments.</p>'
      ].join('\n'),
      contentHtml: ['<h2 id="notes-from-2025">Notes from 2025</h2>', '<p>Body text</p>'].join('\n')
    });
  });

  it('uses rendered heading metadata instead of raw h2 tags in the intro', () => {
    const rendered = [
      '<p><h2>Just a raw HTML example</h2></p>',
      '<h2 id="notes-from-2025">Notes from 2025</h2>',
      '<p>Body text</p>'
    ].join('\n');

    expect(splitMemoRenderedHtml(rendered, true, [{ depth: 2, slug: 'notes-from-2025' }])).toEqual({
      introHtml: '<p><h2>Just a raw HTML example</h2></p>',
      contentHtml: ['<h2 id="notes-from-2025">Notes from 2025</h2>', '<p>Body text</p>'].join('\n')
    });
  });

  it('keeps all rendered html in content when there is no body intro', () => {
    const rendered = '<h2 id="notes-from-2025">Notes from 2025</h2>\n<p>Body text</p>';

    expect(splitMemoRenderedHtml(rendered, false)).toEqual({
      introHtml: '',
      contentHtml: rendered
    });
  });

  it('resolves rendered sections from markdown body and rendered headings', () => {
    expect(resolveMemoRenderedSections({
      markdownBody: ['Intro', '', '## Notes from 2025', '', 'Body text'].join('\n'),
      renderedHtml: ['<p>Intro</p>', '<h2 id="notes-from-2025">Notes from 2025</h2>', '<p>Body text</p>'].join('\n'),
      headings: [{ depth: 2, text: 'Notes from 2025', slug: 'notes-from-2025' }]
    })).toEqual({
      introHtml: '<p>Intro</p>',
      contentHtml: ['<h2 id="notes-from-2025">Notes from 2025</h2>', '<p>Body text</p>'].join('\n')
    });
  });

  it('builds memo toc groups from H2 and nested H3 headings', () => {
    expect(buildMemoTocGroups([
      { depth: 3, text: 'Orphan H3', slug: 'orphan' },
      { depth: 2, text: 'Notes from 2025', slug: '2025' },
      { depth: 3, text: 'New Home', slug: 'new-home' },
      { depth: 3, text: 'Rainy Night', slug: 'rain' },
      { depth: 2, text: 'Notes from 2026', slug: '2026' }
    ])).toEqual([
      {
        title: 'Notes from 2025',
        items: [
          { text: 'New Home', slug: 'new-home' },
          { text: 'Rainy Night', slug: 'rain' }
        ]
      },
      {
        title: 'Notes from 2026',
        items: []
      }
    ]);
  });
});
