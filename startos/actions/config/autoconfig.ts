import { nodeConfig } from '../../fileModels/rbitcoin.conf'
import { i18n } from '../../i18n'
import { sdk } from '../../sdk'
import { ports, validateConfig } from '../../utils'

const { InputSpec, Value } = sdk

// This schema is the dependency contract. Keep it independent of the visible
// settings forms and limit it to options that dependents need to request.
const dependentConfigSpec = InputSpec.of({
  rpc: Value.toggle({ name: i18n('JSON-RPC'), default: false }),
  electrum: Value.toggle({
    name: i18n('Electrum server'),
    default: false,
  }),
  esplora: Value.toggle({
    name: i18n('Esplora REST API'),
    default: false,
  }),
  sh_index: Value.toggle({
    name: i18n('Address history index'),
    default: false,
  }),
  prune: Value.toggle({ name: i18n('Pruning'), default: false }),
})

const dependencySettings = nodeConfig.read((config) => ({
  rpc: config.rpc_listen !== null,
  electrum: config.electrum_listen !== null,
  esplora: config.esplora_listen !== null,
  sh_index: config.sh_index,
  prune: config.prune_seqsigwit,
}))

export const autoconfig = sdk.Action.withInput(
  'autoconfig',
  async ({ effects }) => {
    // Re-exporting the action lets StartOS recheck tasks after other actions change these settings.
    await dependencySettings.const(effects)
    return {
      name: i18n('Auto-Configure'),
      description: i18n('Configure rbitcoin for another service.'),
      warning: i18n('Saving restarts a running node.'),
      allowedStatuses: 'any',
      group: null,
      visibility: 'hidden',
    }
  },
  async ({ prefill }) => {
    if (!prefill) return dependentConfigSpec

    const requested = prefill as typeof dependentConfigSpec._PARTIAL
    return dependentConfigSpec
      .filterFromPartial(requested)
      .disableFromPartial(
        requested,
        i18n('These fields were provided by a task and cannot be edited'),
      )
  },
  async () => (await dependencySettings.once()) ?? {},
  async ({ effects, input, spec }) => {
    await nodeConfig.update(effects, async (current) => {
      if (!current) throw new Error(i18n('Configuration is not initialized.'))

      const next = { ...current }
      if (spec.rpc && typeof input.rpc === 'boolean') {
        next.rpc_listen = input.rpc ? `0.0.0.0:${ports.rpc}` : null
        if (!input.rpc) next.rest = false
      }
      if (spec.electrum && typeof input.electrum === 'boolean')
        next.electrum_listen = input.electrum
          ? `0.0.0.0:${ports.electrum}`
          : null
      if (spec.esplora && typeof input.esplora === 'boolean')
        next.esplora_listen = input.esplora ? `0.0.0.0:${ports.esplora}` : null
      if (spec.sh_index && typeof input.sh_index === 'boolean')
        next.sh_index = input.sh_index
      if (spec.prune && typeof input.prune === 'boolean') {
        if (input.prune && !current.prune_seqsigwit)
          throw new Error(i18n('Use Storage and pruning to enable pruning.'))
        next.prune_seqsigwit = input.prune
      }

      await validateConfig(next)
      return next
    })
    return {
      version: '1',
      title: i18n('Settings saved'),
      message: null,
      result: null,
    }
  },
)
