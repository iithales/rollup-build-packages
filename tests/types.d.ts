declare module '*rollup.config.base.mjs' {
  import type { RollupOptions } from 'rollup'

  export interface RollupConfigFactoryOptions {
    input?: string
    mode?: string
    extractCss?: boolean
    emitDts?: boolean
    emitPackageFiles?: boolean
    clean?: boolean
    compress?: boolean
    analyze?: boolean
  }

  export function createRollupConfig(options?: RollupConfigFactoryOptions): RollupOptions
}
