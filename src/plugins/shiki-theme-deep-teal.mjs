/**
 * Deep Teal Shiki themes: code blocks drawn from the site palette instead of
 * GitHub's. Both renderers (public Astro Shiki and the admin preview
 * @shikijs/rehype) consume the same objects via `markdownShikiThemes`.
 *
 * Every foreground is measured against the code surface (--tile-2):
 * light #f1faf9, dark #10494a. Keywords are burgundy, strings the teal text
 * accent, numbers amber, comments the faint/muted ink; nothing here is a hover
 * or surface colour elsewhere on the site.
 */
const buildTheme = (name, type, c) => ({
  name,
  type,
  colors: {
    'editor.background': c.bg,
    'editor.foreground': c.fg
  },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.comment, fontStyle: 'italic' } },
    {
      scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new', 'keyword.operator.expression', 'variable.language'],
      settings: { foreground: c.keyword }
    },
    { scope: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string'], settings: { foreground: c.string } },
    { scope: ['constant.numeric', 'constant.language', 'constant.character', 'constant.other', 'keyword.other.unit'], settings: { foreground: c.number } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call'], settings: { foreground: c.fn } },
    { scope: ['entity.name.type', 'entity.name.class', 'entity.name.namespace', 'support.type', 'support.class', 'entity.other.inherited-class'], settings: { foreground: c.type } },
    { scope: ['variable', 'variable.other', 'variable.parameter', 'meta.object-literal.key'], settings: { foreground: c.fg } },
    { scope: ['entity.name.tag', 'punctuation.definition.tag'], settings: { foreground: c.keyword } },
    { scope: ['entity.other.attribute-name'], settings: { foreground: c.number } },
    { scope: ['support.type.property-name', 'meta.property-name', 'entity.name.tag.yaml', 'support.type.property-name.json', 'string.unquoted.plain.out.yaml'], settings: { foreground: c.property } },
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: c.punct } },
    { scope: ['markup.heading', 'markup.bold'], settings: { foreground: c.keyword } },
    { scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
    { scope: ['markup.inserted'], settings: { foreground: c.string } },
    { scope: ['markup.deleted', 'invalid', 'invalid.illegal'], settings: { foreground: c.danger } }
  ]
});

export const deepTealLight = buildTheme('deep-teal-light', 'light', {
  bg: '#f1faf9',
  fg: '#0b3d3e',
  comment: '#587776',
  keyword: '#731a1a',
  property: '#731a1a',
  string: '#0e6f66',
  number: '#8a5a12',
  fn: '#9a3335',
  type: '#2f6f9f',
  punct: '#4a6868',
  danger: '#9a3335'
});

export const deepTealDark = buildTheme('deep-teal-dark', 'dark', {
  bg: '#10494a',
  fg: '#e7fbfa',
  comment: '#9cc7c3',
  keyword: '#f0c9a8',
  property: '#f0c9a8',
  string: '#2ec4b6',
  number: '#e0a94a',
  fn: '#f4a9a4',
  type: '#9ccbe8',
  punct: '#9cc7c3',
  danger: '#e8999a'
});
