import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'

export const contentImage = defineType({
  name: 'contentImage',
  title: 'Image',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'asset',
      title: 'Image',
      type: 'image',
      description:
        'Upload a high-resolution image (at least 1600px wide works well). Use the crop and hotspot tools to keep the important part in view.',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'string',
      description:
        'Describe what the image shows for people using screen readers, for example “Vocintervue’s interview screen with live feedback”. This is required for accessibility and SEO.',
      validation: (rule) => rule.required().max(200),
    }),
  ],
  preview: {
    select: {title: 'alt', media: 'asset'},
    prepare: ({title, media}) => ({title: title || 'Missing alternative text', media}),
  },
})
