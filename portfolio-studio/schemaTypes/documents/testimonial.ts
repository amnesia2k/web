import {CommentIcon} from '@sanity/icons/Comment'
import {defineField, defineType} from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  description:
    'Create and manage the quotes in the Testimonials section. Visitors switch between them with the numbered buttons.',
  type: 'document',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'quote',
      title: 'Quote',
      type: 'text',
      rows: 4,
      description:
        'What the person said, without quotation marks. It is shown in very large type, so one to three sentences read best.',
      validation: (rule) => rule.required().max(280),
    }),
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'The person’s full name, shown in bold below the quote.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      description:
        'The person’s job title and company, shown beside their name, for example “CTO, Vocintervue” or “Product Manager”.',
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: 'project',
      title: 'Related project',
      type: 'reference',
      to: [{type: 'project'}],
      description:
        'Optional. The project you worked on together. Its name appears as the small label above the quote; leave empty to show no label.',
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      description:
        'Controls the quote’s position and its 01, 02, 03 button. Lower numbers appear first; use 10, 20, 30 to leave room for later additions.',
      validation: (rule) => rule.required().integer().min(0),
    }),
  ],
  orderings: [{title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {
    select: {name: 'name', role: 'role', project: 'project.title', quote: 'quote'},
    prepare: ({name, role, project, quote}) => ({
      title: name || 'Unnamed person',
      subtitle: [role, project].filter(Boolean).join(' · ') || quote,
    }),
  },
})
