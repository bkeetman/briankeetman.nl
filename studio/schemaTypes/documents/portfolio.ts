import { defineField, defineType } from 'sanity';

export const portfolio = defineType({
  name: 'portfolio',
  description: 'portfolio wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
  title: 'Klantwerk',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      description: 'title wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
      title: 'Titel',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      description: 'slug wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      description: 'description wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
      title: 'Korte intro',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'date',
      description: 'date wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
      title: 'Datum',
      type: 'date',
      options: {
        dateFormat: 'YYYY-MM-DD',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'client',
      description: 'client wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
      title: 'Opdrachtgever',
      type: 'string',
    }),
    defineField({
      name: 'technologies',
      description: 'technologies wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
      title: 'Technologieën',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'website',
      description: 'website wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
      title: 'Website',
      type: 'url',
    }),
    defineField({
      name: 'mainImage',
      description: 'mainImage wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
      title: 'Afbeelding',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alt-tekst',
          validation: (rule) => rule.max(140),
        }),
      ],
    }),
    defineField({
      name: 'body',
      description: 'body wordt gebruikt op /portfolio en de detailpagina van het klantproject; niet automatisch op de homepage.',
      title: 'Body',
      type: 'blockContent',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'client',
      media: 'mainImage',
    },
  },
  orderings: [
    {
      title: 'Datum, nieuw naar oud',
      name: 'dateDesc',
      by: [
        { field: 'date', direction: 'desc' },
        { field: '_createdAt', direction: 'desc' },
      ],
    },
  ],
});
