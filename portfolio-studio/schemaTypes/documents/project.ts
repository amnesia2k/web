import {ProjectsIcon} from '@sanity/icons/Projects'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {DESCRIPTION_PREVIEW_LENGTH, PROJECT_ROLES} from '../constants'

export const project = defineType({
  name: 'project',
  title: 'Project',
  description:
    'Create and manage the projects in Selected work. Each project appears as a card in the carousel and opens into a details view.',
  type: 'document',
  icon: ProjectsIcon,
  groups: [
    {name: 'card', title: 'Showcase card', default: true},
    {name: 'details', title: 'Project details'},
    {name: 'settings', title: 'Settings'},
  ],
  fields: [
    // ── Shared by the card and the details view ──
    defineField({
      name: 'title',
      title: 'Project name',
      type: 'string',
      group: ['card', 'details'],
      description:
        'The large heading on the card and at the top of the details view, for example “Vocintervue”.',
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: 'description',
      title: 'Project description',
      type: 'text',
      rows: 6,
      group: ['card', 'details'],
      description: `What the product is and who it is for. The full text appears in the details view. The card and link previews show only the first ${DESCRIPTION_PREVIEW_LENGTH} characters, so put the most important sentence first.`,
      validation: (rule) => rule.required().min(40),
    }),

    // ── Showcase card ──
    defineField({
      name: 'mainImage',
      title: 'Main image',
      type: 'contentImage',
      group: 'card',
      description:
        'The image shown inside the coloured box on the project card. A landscape screenshot works best.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      group: 'card',
      description:
        'The badge on the card that says what part you played, shown next to the work filters.',
      options: {list: PROJECT_ROLES, layout: 'radio', direction: 'horizontal'},
      initialValue: 'Fullstack',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'domains',
      title: 'Work filters',
      type: 'array',
      group: 'card',
      description:
        'Tick every filter this project belongs to. The project shows under each ticked filter, and their names appear as the small label on the card, for example “WEB · SERVER”. Add new filters under Work filters in the sidebar.',
      of: [defineArrayMember({type: 'reference', to: [{type: 'domain'}]})],
      options: {layout: 'grid'},
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: 'cardColor',
      title: 'Card colour',
      type: 'cardColor',
      group: 'card',
      description:
        'The colour of the box behind the main image. Use a preset or your own colour, and pick one different from the projects next to it in the carousel.',
      validation: (rule) => rule.required(),
    }),

    // ── Project details (modal and project page) ──
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      group: 'details',
      description:
        'Optional. Screenshots shown in a scrolling strip in the details view, in this order. Drag to reorder. Portrait phone screenshots and landscape web screenshots both work.',
      of: [defineArrayMember({type: 'contentImage'})],
      options: {layout: 'grid'},
    }),
    defineField({
      name: 'stack',
      title: 'Tech stack',
      type: 'array',
      group: 'details',
      description:
        'Optional. The tools and frameworks used, shown as tags under “Tech stack”. Type one, for example “Next.js”, and press Enter to add it.',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'links',
      title: 'Links',
      type: 'array',
      group: 'details',
      description:
        'Optional. Buttons under “Links” in the details view, such as the live site or app store pages. The first link is shown as the filled button; the rest are outlined.',
      of: [defineArrayMember({type: 'projectLink'})],
      validation: (rule) => rule.max(8),
    }),

    // ── Settings ──
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'settings',
      description:
        'This becomes the project’s web address, for example “/work/vocintervue”. Click Generate to create it from the project name. Changing it later breaks links people have already shared.',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      group: 'settings',
      description:
        'Controls the project’s position in the carousel and the previous/next links. Lower numbers appear first; use 10, 20, 30 to leave room for later additions.',
      validation: (rule) => rule.required().integer().min(0),
    }),
  ],
  orderings: [{title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {
    select: {
      title: 'title',
      role: 'role',
      domain0: 'domains.0.title',
      domain1: 'domains.1.title',
      domain2: 'domains.2.title',
      media: 'mainImage.asset',
    },
    prepare: ({title, role, domain0, domain1, domain2, media}) => ({
      title: title || 'Untitled project',
      subtitle: [role, [domain0, domain1, domain2].filter(Boolean).join(' · ')]
        .filter(Boolean)
        .join(' — '),
      media,
    }),
  },
})
