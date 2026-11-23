import {Box, Card, Flex} from '@sanity/ui'
import {type StringInputProps, useFormValue} from 'sanity'
import {isCssColor} from '../lib/color'
import {COLOR_FORMATS, PROJECT_THEMES} from '../schemaTypes/constants'

/**
 * A colour text input with a live swatch. The placeholder follows the
 * format chosen in the sibling `format` field.
 */
export function ColorValueInput(props: StringInputProps) {
  const parent = useFormValue(props.path.slice(0, -1)) as {format?: string} | undefined
  const format = COLOR_FORMATS.find((item) => item.value === parent?.format)
  const swatch = props.value && isCssColor(props.value) ? props.value : undefined

  return (
    <Flex gap={2} align="center">
      <Box flex={1}>
        {props.renderDefault({
          ...props,
          elementProps: {...props.elementProps, placeholder: format?.example},
        })}
      </Box>
      <Swatch color={swatch} />
    </Flex>
  )
}

/** The preset radio list with a swatch of the chosen preset beside it. */
export function PresetSwatchInput(props: StringInputProps) {
  const preset = PROJECT_THEMES.find((theme) => theme.value === props.value)
  return (
    <Flex gap={3} align="center">
      <Box flex={1}>{props.renderDefault(props)}</Box>
      <Swatch color={preset?.hex} />
    </Flex>
  )
}

function Swatch({color}: {color?: string}) {
  return (
    <Card
      radius={2}
      border
      style={{width: 36, height: 36, flexShrink: 0, background: color ?? 'transparent'}}
      aria-hidden
    />
  )
}
