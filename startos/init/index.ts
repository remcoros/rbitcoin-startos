import { sdk } from '../sdk'
import { dependencies } from '../dependencies'
import { setInterfaces } from '../interfaces'
import { versionGraph } from '../versions'
import { actions } from '../actions'
import { restoreInit } from '../backups'
import { seedFiles } from './seedFiles'
import { watchCredentials } from './watchCredentials'
import { onionTarget } from './onionTarget'

export const init = sdk.setupInit(
  restoreInit,
  versionGraph,
  // Start watching exports even if a later init cannot parse its settings.
  watchCredentials,
  seedFiles,
  setInterfaces,
  actions,
  dependencies,
  onionTarget,
)

export const uninit = sdk.setupUninit(versionGraph, onionTarget)
