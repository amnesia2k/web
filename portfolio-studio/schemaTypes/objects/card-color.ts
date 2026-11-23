import {DropIcon} from '@sanity/icons/Drop'
import {defineField, defineType} from 'sanity'
import {ColorValueInput, PresetSwatchInput} from '../../components/ColorValueInput'
import {validateColor} from '../../lib/color'
import {COLOR_FORMATS, PROJECT_THEME_OPTIONS, PROJECT_THEMES} from '../constants'

type CardColorParent = {mode?: 'preset' | 'custom'; format?: string} | undefined

const isCustom = (parent: unknown) => (parent as CardColorParent)?.mode === 'custom'

export const cardColor = defineType({
  name: 'cardColor',
  title: 'Card colour',
  type: 'object',
  icon: DropIcon,
  fields: [
    defineField({
      name: 'mode',
      title: 'Colour type',
      type: 'string',
      description:
        'Choose Preset to use one of the site’s matching colours, or Custom to enter any colour yourself.',
      options: {
        list: [
          {title: 'Preset', value: 'preset'},
          {title: 'Custom', value: 'custom'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'preset',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'preset',
      title: 'Preset colour',
      type: 'string',
      description: 'One of the colours already designed for the site. The swatch shows your pick.',
      options: {list: PROJECT_THEME_OPTIONS, layout: 'radio'},
      initialValue: PROJECT_THEMES[0].value,
      components: {input: PresetSwatchInput},
      hidden: ({parent}) => isCustom(parent),
      validation: (rule) =>
        rule.custom((preset, context) =>
          !isCustom(context.parent) && !preset ? 'Choose a preset colour' : true,
        ),
    }),
    defineField({
      name: 'format',
      title: 'Colour format',
      type: 'string',
      description:
        'The format you will type the colour in. Pick whichever your design tool gives you; they all look the same on the site.',
      options: {
        list: COLOR_FORMATS.map(({title, value}) => ({title, value})),
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'hex',
      hidden: ({parent}) => !isCustom(parent),
      validation: (rule) =>
        rule.custom((format, context) =>
          isCustom(context.parent) && !format ? 'Choose a colour format' : true,
        ),
    }),
    defineField({
      name: 'background',
      title: 'Background colour',
      type: 'string',
      description:
        'The colour of the box behind the main image, in the format chosen above. Light, soft colours work best behind screenshots. The swatch updates as you type.',
      components: {input: ColorValueInput},
      hidden: ({parent}) => !isCustom(parent),
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as CardColorParent
          if (!isCustom(parent)) return true
          if (!value) return 'Enter a background colour'
          return validateColor(value, parent?.format)
        }),
    }),
    defineField({
      name: 'pattern',
      title: 'Dot pattern colour',
      type: 'string',
      description:
        'Optional. The colour of the faint dot pattern over the background, in the same format. Leave empty to use a darker shade of the background automatically.',
      components: {input: ColorValueInput},
      hidden: ({parent}) => !isCustom(parent),
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as CardColorParent
          if (!isCustom(parent) || !value) return true
          return validateColor(value, parent?.format)
        }),
    }),
  ],
  preview: {
    select: {mode: 'mode', preset: 'preset', background: 'background'},
    prepare: ({mode, preset, background}) => ({
      title:
        mode === 'custom'
          ? `Custom: ${background || 'not set'}`
          : PROJECT_THEMES.find((theme) => theme.value === preset)?.name || 'Preset not set',
    }),
  },
})
