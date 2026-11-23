import {LinkIcon} from '@sanity/icons/Link'
import {defineField, defineType} from 'sanity'

export const projectLink = defineType({
  name: 'projectLink',
  title: 'Link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'label',
      title: 'Link text',
      type: 'string',
      description: 'The words shown on the button, for example “Visit Vocintervue” or “App Store”.',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: 'url',
      title: 'Link destination',
      type: 'url',
      description:
        'The full web address the button opens in a new tab, for example “https://vocintervue.com”.',
      validation: (rule) => rule.required().uri({scheme: ['http', 'https']}),
    }),
  ],
  preview: {
    select: {title: 'label', subtitle: 'url'},
  },
})
