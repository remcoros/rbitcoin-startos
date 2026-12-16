import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.10.3:0',
  releaseNotes: {
    en_US: `- Update to [rbitcoin 0.10.3](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.3).
- Fix initial sync stalls and improve recovery after a power loss or a shutdown with low disk space.
- Electrum and Esplora count outputs as well as transactions toward the unpaged history limit. If a large address history request fails because it exceeds the limit, raise **Unpaged history limit** in **API limits**.`,
    es_ES: `- Actualización a [rbitcoin 0.10.3](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.3).
- Corrige bloqueos durante la sincronización inicial y mejora la recuperación tras un corte de energía o un apagado con poco espacio en disco.
- Electrum y Esplora cuentan tanto las salidas como las transacciones para el límite de historial sin paginar. Si una consulta de historial de una dirección falla porque supera el límite, aumenta el **Límite de historial sin paginar** en **Límites de API**.`,
    de_DE: `- Aktualisierung auf [rbitcoin 0.10.3](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.3).
- Behebt Stillstände bei der Erstsynchronisierung und verbessert die Wiederherstellung nach Stromausfall oder Herunterfahren bei knappem Speicherplatz.
- Electrum und Esplora zählen Ausgänge und Transaktionen für das Limit für unpaginierten Verlauf. Wenn eine Adressverlaufsabfrage das Limit überschreitet, erhöhe das **Limit für unpaginierten Verlauf** unter **API-Limits**.`,
    pl_PL: `- Aktualizacja do [rbitcoin 0.10.3](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.3).
- Naprawia zawieszanie się początkowej synchronizacji i usprawnia odzyskiwanie po utracie zasilania lub zamknięciu węzła przy małej ilości miejsca na dysku.
- Electrum i Esplora uwzględniają zarówno wyjścia, jak i transakcje w limicie historii bez stronicowania. Jeśli zapytanie o historię adresu przekracza limit, zwiększ **Limit historii bez stronicowania** w sekcji **Limity API**.`,
    fr_FR: `- Mise à jour vers [rbitcoin 0.10.3](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.3).
- Corrige les blocages de la synchronisation initiale et améliore la récupération après une panne de courant ou un arrêt avec peu d’espace disque disponible.
- Electrum et Esplora comptent les sorties et les transactions dans la limite d’historique non paginé. Si une requête d’historique d’adresse dépasse cette limite, augmentez la **Limite d’historique non paginé** dans **Limites des API**.`,
  },
  migrations: {},
})
