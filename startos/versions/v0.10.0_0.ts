import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

export const v_0_10_0_0 = VersionInfo.of({
  version: '0.10.0:0',
  releaseNotes: {
    en_US: `- Update the Testnet5 node to [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- The node upgrades an existing chain store in place. Keep a separate pre-upgrade backup if you need to return to the previous version. New backups preserve settings and RPC credentials. Restore onto an empty volume to sync the chain and rebuild indexes.
- To accept Testnet5 peers over Tor, use Add Onion Service under Interfaces → P2P.`,
    es_ES: `- Actualiza el nodo Testnet5 a [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- El nodo actualiza los datos de la cadena en el mismo volumen. Conserva una copia separada previa a la actualización si necesitas volver a la versión anterior. Las nuevas copias guardan los ajustes y las credenciales RPC. Al restaurar en un volumen vacío, se sincroniza la cadena y se reconstruyen los índices.
- Para aceptar pares de Testnet5 por Tor, usa Añadir servicio onion en Interfaces → P2P.`,
    de_DE: `- Aktualisiere den Testnet5-Node auf [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- Der Node aktualisiert vorhandene Blockchain-Daten direkt auf dem Volume. Bewahre eine separate Sicherung von vor dem Update auf, wenn du zur vorherigen Version zurückkehren möchtest. Neue Sicherungen enthalten Einstellungen und RPC-Zugangsdaten. Bei der Wiederherstellung auf einem leeren Volume synchronisiert der Node die Blockchain und baut die Indizes neu auf.
- Für eingehende Testnet5-Peers über Tor füge unter Schnittstellen → P2P einen Onion-Dienst hinzu.`,
    pl_PL: `- Zaktualizuj węzeł Testnet5 do [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- Węzeł aktualizuje istniejące dane łańcucha na tym samym woluminie. Zachowaj osobną kopię sprzed aktualizacji, jeśli chcesz wrócić do poprzedniej wersji. Nowe kopie zachowują ustawienia i dane dostępowe RPC. Po przywróceniu na pustym woluminie węzeł synchronizuje łańcuch i odbudowuje indeksy.
- Aby przyjmować połączenia Testnet5 przez Tora, dodaj usługę onion w Interfejsy → P2P.`,
    fr_FR: `- Mettez le nœud Testnet5 à jour vers [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- Le nœud met à jour les données de la chaîne sur le même volume. Gardez une sauvegarde séparée effectuée avant la mise à jour pour pouvoir revenir à la version précédente. Les nouvelles sauvegardes conservent les réglages et les identifiants RPC. Après une restauration sur un volume vide, le nœud synchronise la chaîne et reconstruit les index.
- Pour accepter des pairs Testnet5 via Tor, ajoutez un service onion sous Interfaces → P2P.`,
  },
  migrations: {
    up: async ({ effects }) => {
      await sdk.action.clearTask(effects, `${sdk.manifest.id}:peers`)
    },
    down: IMPOSSIBLE,
  },
})
