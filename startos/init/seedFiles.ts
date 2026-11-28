import * as fs from 'node:fs/promises'
import { sdk } from '../sdk'
import { recoveryRequest, hasPrunedStore } from '../utils'
import { storage } from '../actions/storage'
import { i18n } from '../i18n'
import { nodeConfig } from '../fileModels/rbitcoin.conf'
import { storeJson } from '../fileModels/store.json'

export const seedFiles = sdk.setupOnInit(async (effects, kind) => {
  await fs.mkdir(sdk.volumes.startos.path, { recursive: true, mode: 0o700 })
  await fs.chmod(sdk.volumes.startos.path, 0o700)
  if (kind === 'restore') {
    await fs.rm(recoveryRequest, { force: true })
    const pruned = await hasPrunedStore()
    const config = await nodeConfig.read().once()
    if (pruned && !config?.prune_seqsigwit) {
      await nodeConfig.merge(effects, {
        prune_seqsigwit: true,
      })
      await sdk.action.createOwnTask(effects, storage, 'important', {
        reason: i18n(
          'The restored chain is pruned. Pruning was enabled to match it. Review storage settings.',
        ),
      })
    }
  }
  if (!kind) return
  await storeJson.merge(effects, {})
  await nodeConfig.merge(effects, {})
})
