import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '4n0zdon4',
    dataset: 'production',
  },
  /**
   * Types for the website's GROQ queries. After changing a schema or a
   * query, run `bun run typegen` here.
   */
  typegen: {
    enabled: true,
    path: '../portfolio-page/src/**/*.{ts,tsx}',
    schema: 'schema.json',
    generates: '../portfolio-page/src/sanity/types.ts',
    overloadClientMethods: true,
  },
  deployment: {
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
