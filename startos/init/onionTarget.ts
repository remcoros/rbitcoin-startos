import { setupOnionTarget } from 'tor-startos/startos/utils/target'
import { manifest } from '../manifest'
import { sdk } from '../sdk'
import { ports } from '../utils'

export const onionTarget = setupOnionTarget(sdk, {
  packageId: manifest.id,
  hostId: 'peer',
  internalPort: ports.peer,
  target: ports.peerOnionRelay,
})
