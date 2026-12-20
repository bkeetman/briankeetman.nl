import { defineField, defineType } from 'sanity';
import definitions from './template-fields.json';

const sections: Record<string, string> = {
  hero: 'Introductie', services: 'Diensten', gallery: 'Klantwerk', apps: 'Eigen apps',
  about: 'Over mij', contact: 'Contact', navigation: 'Navigatie en bedrijfsgegevens',
  process: 'Werkwijze', technology: 'Techniek', seo: 'Zoekmachines', images: 'Afbeeldingen',
};

/** Stable editorial contracts. Never derive field identity or labels from fallback values. */
export const templates = Object.entries(definitions).map(([name, definition]) => defineType({
  name,
  title: definition.title,
  type: 'document',
  preview: {prepare: () => ({title: definition.title})},
  fields: [
    ...(name === 'homePage' ? [defineField({
      name: 'appProjects', title: 'Gekoppelde app-projecten', type: 'array',
      description: 'Vaste kaartvolgorde: OddFellows, SiteHome, Folio, Dingetje. Koppeling op slug; slepen wijzigt de kaarten niet.',
      of: [{type: 'reference', to: [{type: 'project'}]}],
    })] : []),
    ...(name === 'homePage' ? [defineField({
      name: 'clientCards', title: 'Klantkaarten op de homepage', type: 'array',
      description: 'Alleen deze selectie verschijnt bij Klantwerk op de homepage, in deze volgorde. Wissen herstelt de oorspronkelijke vier; een lege lijst toont geen kaarten. Portfolio-items verschijnen nooit automatisch.',
      validation: (rule) => rule.max(4),
      of: [{type: 'object', name: 'clientCard', title: 'Klantkaart', fields: [
        {name: 'portfolio', title: 'Bestaand klantproject (optioneel)', type: 'reference', to: [{type: 'portfolio'}], description: 'Optionele koppeling voor deze homepagekaart; maakt geen nieuw portfolio-item.'},
        {name: 'title', title: 'Titel op de homepage', type: 'string', validation: (rule) => rule.required().max(120)},
        {name: 'description', title: 'Uitleg op de homepage', type: 'text', validation: (rule) => rule.max(1000)},
        {name: 'href', title: 'Bestemming van de homepagekaart', type: 'url', validation: (rule) => rule.required().uri({allowRelative: true, scheme: ['http', 'https']})},
        {name: 'linkLabel', title: 'Linktekst op de homepage', type: 'string', validation: (rule) => rule.required().max(80)},
        {name: 'external', title: 'Externe website', type: 'boolean', description: 'Externe bestemming van deze homepagekaart.'},
        {name: 'paper', title: 'Kaartkleur op de homepage', type: 'string', validation: (rule) => rule.regex(/^#[0-9a-fA-F]{6}$/)},
        {name: 'image', title: 'Afbeelding op de homepage', type: 'image', options: {hotspot: true}, fields: [
          {name: 'alt', title: 'Alternatieve tekst op de homepage', type: 'string', validation: (rule) => rule.max(200)},
        ]},
      ], preview: {select: {title: 'title', media: 'image'}}}],
    })] : []),
    defineField({name: 'blankFields' , title: 'Bewust lege teksten', type: 'array',
      description: 'Selecteer een tekstveld om bewust niets te tonen, ook als het tekstvak leeg is. Deselecteer voor de ingevulde tekst of, bij een gewist vak, de oorspronkelijke tekst.',
      of: [{type: 'string'}], options: {list: definition.fields.map((field) => ({title: field.title, value: field.key}))},
    }),
    defineField({name: 'images', title: 'Afbeeldingen', type: 'object', fields: definition.images.map((image) => defineField({
      name: image.key, title: image.title, type: 'image', options: {hotspot: true},
      description: 'Vervang de afbeelding; uitsnede en focuspunt worden op de website toegepast. Zonder afbeelding blijft de oorspronkelijke versie zichtbaar.',
      validation: (rule) => rule.required().warning('Zonder afbeelding gebruikt de website de oorspronkelijke versie.'),
      fields: [{name: 'decorative', title: 'Decoratieve afbeelding (geen alternatieve tekst)', type: 'boolean', description: 'Aan: bewust lege alternatieve tekst. Uit: gebruik de ingevulde tekst of de oorspronkelijke tekst.'}, {name: 'alt', title: 'Alternatieve tekst', type: 'string',
        description: 'Beschrijf de afbeelding. Zonder waarde blijft de bestaande alternatieve tekst gelden. Kies Decoratieve afbeelding om bewust geen tekst te tonen.',
        validation: (rule) => rule.max(200),
      }],
    }))}),
    defineField({name: 'copy', title: 'Teksten', type: 'object',
      fieldsets: [...new Set(definition.fields.map((field) => field.section))].map((section) => ({name: section, title: sections[section], options: {collapsible: true}})),
      fields: definition.fields.map((field) => defineField({
        name: field.key, title: field.title, description: field.description,
        fieldset: field.section, type: field.type === 'text' ? 'text' : 'string',
        validation: (rule) => rule.max(field.max),
      })),
    }),
  ],
}));
