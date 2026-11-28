import { FileHelper } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { nodeConfig } from '../fileModels/rbitcoin.conf'
import { storeJson } from '../fileModels/store.json'
import { setRpcCredentials } from '../actions/setRpcCredentials'
import { reconcileRpcExports } from '../utils'

function watchSetting<A, B>(file: FileHelper<A>, map: (value: A) => B) {
  // A parse error in the file model would terminate its watch. Keep observing
  // the file when it is invalid so both invalidation and repair are detected.
  return FileHelper.string(file.path).read((raw) => {
    try {
      return map(file.validate(file.readData(raw)))
    } catch {
      return null
    }
  })
}

const configSettings = watchSetting(nodeConfig, (config) => ({
  rpc: config.rpc_listen,
  prune: config.prune_seqsigwit,
}))
const rpcSecrets = watchSetting(storeJson, (store) => ({
  password: store.rpcPassword,
  token: store.rpcToken,
}))

export const watchCredentials = sdk.setupOnInit(async (effects) => {
  await Promise.allSettled([
    configSettings.const(effects),
    rpcSecrets.const(effects),
  ])
  const { config, store } = await reconcileRpcExports()
  if (config?.rpc_listen && (!store?.rpcPassword || !store.rpcToken))
    await sdk.action.createOwnTask(effects, setRpcCredentials, 'critical', {
      reason: i18n('RPC needs credentials.'),
    })
  else
    await sdk.action.clearTask(
      effects,
      `${sdk.manifest.id}:${setRpcCredentials.id}`,
    )
})
