import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.10.2:0',
  releaseNotes: {
    en_US: `- Update to [rbitcoin 0.10.2](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.2).
- Fix a JSON parsing crash affecting Electrum, Esplora, and authenticated RPC. Improve peer handshake rate limits and initial sync.
- Electrum and Esplora wait until the chain reaches the minimum required work and the address-history index, if enabled, catches up.
- Before upgrading, make a separate copy or snapshot of the data directory. A regular StartOS backup excludes chain data and indexes.`,
    es_ES: `- Actualización a [rbitcoin 0.10.2](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.2).
- Corrige un fallo al procesar JSON que afecta a Electrum, Esplora y RPC autenticado. Mejora los límites de tráfico al iniciar conexiones entre pares y la sincronización inicial.
- Electrum y Esplora esperan a que la cadena alcance el trabajo mínimo requerido y a que se ponga al día el índice de historial de direcciones, si está activado.
- Antes de actualizar, haz una copia separada o una instantánea del directorio de datos. Una copia de seguridad normal de StartOS excluye los datos de la cadena y los índices.`,
    de_DE: `- Aktualisierung auf [rbitcoin 0.10.2](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.2).
- Behebt einen Absturz bei der JSON-Verarbeitung in Electrum, Esplora und authentifiziertem RPC. Verbessert die Datenratenbegrenzung beim Aufbau von Peer-Verbindungen und die Erstsynchronisierung.
- Electrum und Esplora warten, bis die Blockchain die erforderliche Mindestarbeit erreicht hat und der Adressverlaufsindex, falls aktiviert, auf dem aktuellen Stand ist.
- Erstelle vor dem Update eine separate Kopie oder einen Snapshot des Datenverzeichnisses. Eine reguläre StartOS-Sicherung enthält keine Kettendaten oder Indizes.`,
    pl_PL: `- Aktualizacja do [rbitcoin 0.10.2](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.2).
- Naprawia awarię podczas przetwarzania JSON w Electrum, Esplora i uwierzytelnionym RPC. Usprawnia ograniczanie ruchu podczas nawiązywania połączeń z peerami oraz początkową synchronizację.
- Electrum i Esplora czekają, aż łańcuch osiągnie wymaganą minimalną pracę, a indeks historii adresów, jeśli jest włączony, zostanie zsynchronizowany.
- Przed aktualizacją utwórz oddzielną kopię lub migawkę katalogu danych. Standardowa kopia zapasowa StartOS pomija dane łańcucha i indeksy.`,
    fr_FR: `- Mise à jour vers [rbitcoin 0.10.2](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.2).
- Corrige un plantage lors de la lecture de JSON dans Electrum, Esplora et le RPC authentifié. Améliore la limitation du trafic à l'établissement des connexions entre pairs et la synchronisation initiale.
- Electrum et Esplora attendent que la chaîne atteigne le minimum de travail requis et que l'index d'historique des adresses, s'il est activé, soit à jour.
- Avant la mise à jour, créez une copie distincte ou un instantané du répertoire de données. Une sauvegarde StartOS standard exclut les données de la chaîne et les index.`,
  },
  migrations: {},
})
