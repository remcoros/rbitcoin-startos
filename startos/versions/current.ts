import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.10.4:0',
  releaseNotes: {
    en_US: `- Update to [rbitcoin 0.10.4](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.4).
- Prevent some invalid blocks from stalling initial sync and improve peer request handling and isolated broadcast privacy.
- Electrum now follows protocol 1.6 ordering for unconfirmed transactions, so wallets can verify address history with multiple pending transactions.`,
    es_ES: `- Actualización a [rbitcoin 0.10.4](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.4).
- Evita que ciertos bloques no válidos detengan la sincronización inicial y mejora el manejo de solicitudes de pares y la privacidad de la difusión aislada.
- Electrum ahora ordena las transacciones sin confirmar según el protocolo 1.6. Así, las carteras pueden verificar el historial de direcciones con varias transacciones pendientes.`,
    de_DE: `- Aktualisierung auf [rbitcoin 0.10.4](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.4).
- Verhindert, dass bestimmte ungültige Blöcke die Erstsynchronisierung stoppen. Verbessert die Verarbeitung von Peer-Anfragen und den Datenschutz beim isolierten Senden von Transaktionen.
- Electrum sortiert unbestätigte Transaktionen nach Protokoll 1.6. Dadurch können Wallets den Adressverlauf mit mehreren ausstehenden Transaktionen prüfen.`,
    pl_PL: `- Aktualizacja do [rbitcoin 0.10.4](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.4).
- Zapobiega zatrzymaniu początkowej synchronizacji przez niektóre nieprawidłowe bloki. Usprawnia obsługę żądań węzłów i poprawia prywatność izolowanego rozsyłania transakcji.
- Electrum porządkuje teraz niepotwierdzone transakcje zgodnie z protokołem 1.6. Dzięki temu portfele mogą sprawdzać historię adresów z wieloma oczekującymi transakcjami.`,
    fr_FR: `- Mise à jour vers [rbitcoin 0.10.4](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.4).
- Empêche certains blocs invalides de bloquer la synchronisation initiale. Améliore le traitement des requêtes des pairs et la confidentialité de la diffusion isolée des transactions.
- Electrum trie désormais les transactions non confirmées selon le protocole 1.6. Les portefeuilles peuvent ainsi vérifier l’historique des adresses ayant plusieurs transactions en attente.`,
  },
  migrations: {},
})
