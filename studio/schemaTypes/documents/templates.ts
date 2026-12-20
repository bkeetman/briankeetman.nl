import { defineType } from 'sanity';
import defaults from '../../../web/src/sanity/template-defaults.json';

/** Fixed templates: editors change content, never component order or layout. */
export const templates = Object.entries(defaults).map(([name, value]) => defineType({
  name,
  title: ({homePage: 'Homepage', siteSettings: 'Shared site text', servicesPage: 'Services page'} as Record<string, string>)[name] ?? name,
  type: 'document',
  fields: [...(name === 'homePage' ? [{name: 'appProjects', title: 'Featured app projects (card order)', type: 'array' as const, of: [{type: 'reference' as const, to: [{type: 'project'}]}]}] : []), {name: 'images', type: 'object', fields: Object.keys(value.images).map((name) => ({name, type: 'image'}))}, {name: 'copy', title: 'Page copy', type: 'object', fields: Object.entries(value.copy).map(([key, text]) => ({
    name: key, title: text.length > 75 ? text.slice(0,75) + '…' : text,
    type: 'text', rows: text.length > 150 ? 3 : 1,
  }))}],
}));
