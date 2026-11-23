import {HomeIcon} from '@sanity/icons/Home'
import {defineField, defineType} from 'sanity'

export const intro = defineType({
  name: 'intro',
  title: 'Introduction',
  description:
    'Manage the Introduction section beside “Hi, I’m Ola.”. The heading itself stays in the website code.',
  type: 'document',
  icon: HomeIcon,
  fields: [
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
      description:
        'The small uppercase line with the pin icon, written as “City, Country”, for example “Lagos, Nigeria”.',
      initialValue: 'Lagos, Nigeria',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: 'statement',
      title: 'Main statement',
      type: 'string',
      description:
        'The large bold sentence below the location. Keep it to one short sentence so it fits on two lines.',
      initialValue: 'I build software that brings ideas to life.',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'body',
      title: 'Supporting text',
      type: 'text',
      rows: 4,
      description:
        'The paragraph below the main statement, about what you do and how you work. Two or three sentences read best.',
      initialValue:
        'I’m a TypeScript fullstack engineer working across web, server, and mobile. I like turning messy requirements into software that feels simple to use.',
      validation: (rule) => rule.required().max(320),
    }),
  ],
  preview: {
    select: {subtitle: 'statement'},
    prepare: ({subtitle}) => ({title: 'Introduction', subtitle}),
  },
})
