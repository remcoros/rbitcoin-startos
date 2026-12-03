import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.10.1:0',
  releaseNotes: {
    en_US: `- Update to [rbitcoin 0.10.1](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.1).
- Fix recovery after an interrupted block write, mempool replacement, and compact block relay.
- Before upgrading, make a separate copy or snapshot of the data directory. A regular StartOS backup excludes chain data and indexes.`,
    es_ES: `- Actualización a [rbitcoin 0.10.1](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.1).
- Corrige la recuperación tras una escritura de bloque interrumpida, el reemplazo de transacciones en la mempool y la retransmisión de bloques compactos.
- Antes de actualizar, haz una copia separada o una instantánea del directorio de datos. Una copia de seguridad normal de StartOS excluye los datos de la cadena y los índices.`,
    de_DE: `- Aktualisierung auf [rbitcoin 0.10.1](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.1).
- Korrigiert die Wiederherstellung nach einem unterbrochenen Block-Schreibvorgang, den Transaktionsersatz im Mempool und die Weiterleitung kompakter Blöcke.
- Erstelle vor dem Update eine separate Kopie oder einen Snapshot des Datenverzeichnisses. Eine reguläre StartOS-Sicherung enthält keine Kettendaten oder Indizes.`,
    pl_PL: `- Aktualizacja do [rbitcoin 0.10.1](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.1).
- Naprawia odzyskiwanie po przerwanym zapisie bloku, zastępowanie transakcji w mempoolu i przekazywanie kompaktowych bloków.
- Przed aktualizacją utwórz oddzielną kopię lub migawkę katalogu danych. Standardowa kopia zapasowa StartOS pomija dane łańcucha i indeksy.`,
    fr_FR: `- Mise à jour vers [rbitcoin 0.10.1](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.1).
- Corrige la récupération après une écriture de bloc interrompue, le remplacement des transactions dans la mempool et le relais des blocs compacts.
- Avant la mise à jour, créez une copie distincte ou un instantané du répertoire de données. Une sauvegarde StartOS standard exclut les données de la chaîne et les index.`,
  },
  migrations: {},
})
