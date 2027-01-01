import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_0_10_0_0 } from './v0.10.0_0'
import { v_0_10_99_1 } from './v0.10.99_1'

export const versionGraph = VersionGraph.of({
  current,
  other: [v_0_10_0_0, v_0_10_99_1],
})
