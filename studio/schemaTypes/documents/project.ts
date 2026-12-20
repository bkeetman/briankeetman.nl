import { defineField, defineType } from 'sanity';

export const project = defineType({
  name: 'project',
  description: 'project wordt gebruikt op /projects en de detailpagina van de eigen app.',
  title: 'Eigen apps',
  type: 'document',
  fields: [
    defineField({ name: 'media', title: 'Project media', type: 'object', fields: [
      ...['logo', 'preview', 'thumbnail'].map((name) => defineField({name, type: 'image', fields: [{name: 'alt', type: 'string'}]})),
      defineField({name: 'screenshots', type: 'array', of: [{type: 'object', fields: [
        {name: 'image', type: 'image', validation: (rule) => rule.required()},
        {name: 'alt', title: 'Caption and alternative text', type: 'string', validation: (rule) => rule.required()},
        {name: 'device', type: 'string', options: {list: ['Mobiel', 'Web', 'Desktop']}, validation: (rule) => rule.required()},
        {name: 'hero', title: 'Show beside title (excluded from gallery)', type: 'boolean'},
      ], preview: {select: {title: 'alt', media: 'image'}}}]}),
    ]}),
    defineField({
      name: 'title',
      description: 'title wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'Titel',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      description: 'slug wordt gebruikt op /projects en de detailpagina van de eigen app.',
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
      description: 'description wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'Korte intro',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'status',
      description: 'status wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'Concept', value: 'concept' },
          { title: 'In bouw', value: 'in-bouw' },
          { title: 'Beta', value: 'beta' },
          { title: 'Live', value: 'live' },
        ],
      },
    }),
    defineField({
      name: 'startedAt',
      description: 'startedAt wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'Startdatum',
      type: 'date',
      options: {
        dateFormat: 'YYYY-MM-DD',
      },
    }),
    defineField({
      name: 'technologies',
      description: 'technologies wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'Technologieën',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'website',
      description: 'website wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'Website',
      type: 'url',
    }),
    defineField({
      name: 'appStoreUrl',
      description: 'appStoreUrl wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'App Store',
      type: 'url',
    }),
    defineField({
      name: 'googlePlayUrl',
      description: 'googlePlayUrl wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'Google Play',
      type: 'url',
    }),
    defineField({
      name: 'androidComingSoon',
      description: 'androidComingSoon wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'Android binnenkort beschikbaar',
      type: 'boolean',
    }),
    defineField({
      name: 'mainImage',
      description: 'mainImage wordt gebruikt op /projects en de detailpagina van de eigen app.',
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
      description: 'body wordt gebruikt op /projects en de detailpagina van de eigen app.',
      title: 'Body',
      type: 'blockContent',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'status',
      media: 'mainImage',
    },
    prepare: ({ title, subtitle, media }) => ({
      title,
      subtitle:
        subtitle === 'concept'
          ? 'Concept'
          : subtitle === 'in-bouw'
            ? 'In bouw'
            : subtitle === 'beta'
              ? 'Beta'
              : subtitle === 'live'
                ? 'Live'
                : subtitle,
      media,
    }),
  },
  orderings: [
    {
      title: 'Startdatum, nieuw naar oud',
      name: 'startedAtDesc',
      by: [
        { field: 'startedAt', direction: 'desc' },
        { field: '_createdAt', direction: 'desc' },
      ],
    },
  ],
});
