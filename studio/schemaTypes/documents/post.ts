import { defineField, defineType } from 'sanity';

export const post = defineType({
  name: 'post',
  description: 'post wordt gebruikt op /blog en de artikelpagina.',
  title: 'Blog',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      description: 'title wordt gebruikt op /blog en de artikelpagina.',
      title: 'Titel',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      description: 'slug wordt gebruikt op /blog en de artikelpagina.',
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
      description: 'description wordt gebruikt op /blog en de artikelpagina.',
      title: 'Korte intro',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'publishedAt',
      description: 'publishedAt wordt gebruikt op /blog en de artikelpagina.',
      title: 'Publicatiedatum',
      type: 'date',
      options: {
        dateFormat: 'YYYY-MM-DD',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'mainImage',
      description: 'mainImage wordt gebruikt op /blog en de artikelpagina.',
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
      description: 'body wordt gebruikt op /blog en de artikelpagina.',
      title: 'Body',
      type: 'blockContent',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'publishedAt',
      media: 'mainImage',
    },
    prepare(selection) {
      const { title, subtitle, media } = selection;
      return {
        title,
        subtitle: subtitle ? `Geplaatst op ${subtitle}` : undefined,
        media,
      };
    },
  },
  orderings: [
    {
      title: 'Datum, nieuw naar oud',
      name: 'dateDesc',
      by: [
        { field: 'publishedAt', direction: 'desc' },
        { field: '_createdAt', direction: 'desc' },
      ],
    },
  ],
});
