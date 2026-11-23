import {TagIcon} from '@sanity/icons/Tag'
import {defineField, defineType} from 'sanity'

export const domain = defineType({
  name: 'domain',
  title: 'Work filter',
  description:
    'Create and manage the filter buttons above Selected work, such as Web, Server, and Mobile. “All work” is always shown first and is not managed here.',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Filter name',
      type: 'string',
      description:
        'The text on the filter button and in the small label on each project card, for example “Web”.',
      validation: (rule) => rule.required().max(20),
    }),
    defineField({
      name: 'slug',
      title: 'Filter ID',
      type: 'slug',
      description:
        'A short ID the website uses to match projects to this filter. Click Generate to create it from the filter name. Avoid changing it once projects use it.',
      options: {source: 'title', maxLength: 32},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      description:
        'Controls the button’s position in the filter bar, after “All work”. Lower numbers appear first; use 10, 20, 30 to leave room for later additions.',
      validation: (rule) => rule.required().integer().min(0),
    }),
  ],
  orderings: [{title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {
    select: {title: 'title', order: 'order'},
    prepare: ({title, order}) => ({
      title: title || 'Untitled filter',
      subtitle: order === undefined ? 'Order not set' : `Position ${order}`,
    }),
  },
})
