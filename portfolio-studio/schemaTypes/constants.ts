/**
 * Values shared between schema types and the Studio structure.
 *
 * The `value` of each option is what the website reads, so changing one
 * means updating the matching code in `portfolio-page` too.
 */

/** Singleton documents: one fixed document ID each, opened straight from the sidebar. */
export const SINGLETONS = {
  intro: {id: 'intro', type: 'intro', title: 'Introduction'},
} as const

export const SINGLETON_TYPES: string[] = Object.values(SINGLETONS).map(
  (singleton) => singleton.type,
)

/** The role badge on a project card. */
export const PROJECT_ROLES = [
  {title: 'Fullstack', value: 'Fullstack'},
  {title: 'Frontend', value: 'Frontend'},
  {title: 'Backend', value: 'Backend'},
  {title: 'Mobile', value: 'Mobile'},
  {title: 'Tooling', value: 'Tooling'},
]

/**
 * Card colour presets. Each value matches a `.visual-<value>` class in the
 * website's `work.css`.
 */
export const PROJECT_THEMES = [
  {name: 'Sage green', value: 'sage', hex: '#cdd9a4'},
  {name: 'Peach', value: 'peach', hex: '#eac8a8'},
  {name: 'Mint', value: 'mint', hex: '#cee0d4'},
  {name: 'Sand', value: 'sand', hex: '#e5e3b6'},
] as const

/** The presets as Studio option-list items, e.g. “Sage green (#cdd9a4)”. */
export const PROJECT_THEME_OPTIONS = PROJECT_THEMES.map(({name, value, hex}) => ({
  title: `${name} (${hex})`,
  value,
}))

/**
 * Colour formats accepted for a custom card colour. `prefix` is what a
 * valid value must start with; `example` is shown as the input placeholder.
 */
export const COLOR_FORMATS = [
  {title: 'HEX', value: 'hex', prefix: '#', example: '#cdd9a4'},
  {title: 'RGB', value: 'rgb', prefix: 'rgb(', example: 'rgb(205 217 164)'},
  {title: 'HSL', value: 'hsl', prefix: 'hsl(', example: 'hsl(73 41% 75%)'},
  {title: 'OKLCH', value: 'oklch', prefix: 'oklch(', example: 'oklch(86% 0.08 115)'},
  {title: 'OKLAB', value: 'oklab', prefix: 'oklab(', example: 'oklab(86% -0.03 0.07)'},
  {title: 'LCH', value: 'lch', prefix: 'lch(', example: 'lch(85% 30 112)'},
  {title: 'LAB', value: 'lab', prefix: 'lab(', example: 'lab(85% -11 28)'},
] as const

export type ColorFormat = (typeof COLOR_FORMATS)[number]['value']

/** How many characters of a project description appear on the card and in link previews. */
export const DESCRIPTION_PREVIEW_LENGTH = 160
