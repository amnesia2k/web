import {COLOR_FORMATS} from '../schemaTypes/constants'

/** True when the browser accepts `value` as a CSS colour. */
export function isCssColor(value: string): boolean {
  if (typeof CSS === 'undefined' || !CSS.supports) return true // no browser (e.g. CLI validation)
  return CSS.supports('color', value)
}

/**
 * Checks a custom colour against its chosen format. Returns an error
 * message, or `true` when the value is valid.
 */
export function validateColor(value: string, formatValue: string | undefined): string | true {
  const format = COLOR_FORMATS.find((item) => item.value === formatValue)
  if (!format) return 'Choose a colour format first'

  const trimmed = value.trim().toLowerCase()
  const matchesFormat =
    format.value === 'hex'
      ? /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(trimmed)
      : trimmed.startsWith(format.prefix) && trimmed.endsWith(')')

  if (!matchesFormat || !isCssColor(trimmed)) {
    return `Enter a valid ${format.title} colour, for example “${format.example}”`
  }
  return true
}
