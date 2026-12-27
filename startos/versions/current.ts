import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.10.5:0',
  releaseNotes: {
    en_US: `- Update to [rbitcoin 0.10.5](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.5).
- Fix stale wallet balances in Electrum and Esplora when the chain tip changes. Large address history queries now queue based on the total outputs they have to decode.
- Improve peer handling during initial sync and enforce the node’s current minimum mempool fee rate when accepting transaction packages.`,
    es_ES: `- Actualización a [rbitcoin 0.10.5](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.5).
- Corrige los saldos desactualizados en Electrum y Esplora cuando cambia la punta de la cadena. Las consultas grandes del historial de direcciones ahora se encolan según el número total de salidas que deben decodificar.
- Mejora la gestión de pares durante la sincronización inicial y aplica la tarifa mínima vigente de la mempool al aceptar paquetes de transacciones.`,
    de_DE: `- Aktualisierung auf [rbitcoin 0.10.5](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.5).
- Korrigiert veraltete Wallet-Salden in Electrum und Esplora, wenn sich die Kettenspitze ändert. Bei umfangreichen Adressverlaufsabfragen entscheidet jetzt auch die Gesamtzahl der zu dekodierenden Ausgänge über die Warteschlange.
- Verbessert die Verarbeitung von Peer-Anfragen bei der Erstsynchronisierung und wendet bei der Annahme von Transaktionspaketen den aktuellen Mindestgebührensatz des Mempools an.`,
    pl_PL: `- Aktualizacja do [rbitcoin 0.10.5](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.5).
- Koryguje nieaktualne salda w Electrum i Esplora przy zmianie końca łańcucha. Duże zapytania o historię adresu trafiają teraz do kolejki z uwzględnieniem wszystkich wyjść do odczytania.
- Usprawnia obsługę węzłów podczas początkowej synchronizacji i stosuje aktualną minimalną stawkę opłaty mempoola przy przyjmowaniu pakietów transakcji.`,
    fr_FR: `- Mise à jour vers [rbitcoin 0.10.5](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.5).
- Corrige les soldes obsolètes dans Electrum et Esplora lorsque la pointe de la chaîne change. La mise en file des requêtes d’historique volumineuses tient désormais compte de toutes les sorties à décoder.
- Améliore la gestion des pairs pendant la synchronisation initiale et applique le taux de frais minimal actuel du mempool aux paquets de transactions reçus.`,
  },
  migrations: {},
})
