import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { nodeConfig } from '../fileModels/rbitcoin.conf'

export const current = VersionInfo.of({
  version: '0.11.0:0',
  releaseNotes: {
    en_US: `- Update the Testnet5 node to [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0). Electrum wallets now receive updates when pending payments are replaced or dropped. JSON-RPC is available during catch-up. Wait for **Readiness** before connecting clients that need a synced node.
- **Peer Settings → Accept incoming I2P connections** gives the node a persistent I2P address when I2P is enabled in Standard mode. Saved manual I2P peers are updated to use port 0.
- **Before updating:** The node opens its existing chain data in place. StartOS blocks an in-place downgrade. Keep a separate copy or snapshot of the data directory if you need to return to 0.10, especially if you use pruning or the address index. Regular StartOS backups omit chain data and indexes, so a restore onto an empty volume requires a fresh sync.
- If you rely on the address index, upstream recommends rebuilding it once to correct rare missing payments. In StartOS, use **Recovery → Rebuild address history**. Address lookups are unavailable during the rebuild, which can take hours.`,
    es_ES: `- Actualiza el nodo Testnet5 a [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0). Las carteras Electrum reciben actualizaciones cuando se sustituyen o descartan pagos pendientes. JSON-RPC está disponible durante la sincronización. Espera a que **Disponibilidad** esté en verde antes de conectar clientes que necesiten un nodo sincronizado.
- **Ajustes de pares → Aceptar conexiones I2P entrantes** da al nodo una dirección I2P persistente cuando I2P está activo en modo Estándar. Los pares I2P guardados manualmente se actualizan para usar el puerto 0.
- **Antes de actualizar:** El nodo abre los datos existentes de la cadena en el mismo volumen. StartOS impide volver a la versión anterior en ese volumen. Conserva una copia separada o una instantánea del directorio de datos si necesitas volver a la versión 0.10, especialmente si usas la poda o el índice de direcciones. Las copias habituales de StartOS omiten los datos de la cadena y los índices, por lo que una restauración en un volumen vacío exige sincronizar de nuevo.
- Si dependes del índice de direcciones, el proyecto recomienda reconstruirlo una vez para corregir casos poco frecuentes de pagos omitidos. En StartOS, usa **Recuperación → Reconstruir historial de direcciones**. Las consultas de direcciones no estarán disponibles durante la reconstrucción, que puede tardar horas.`,
    de_DE: `- Aktualisiere den Testnet5-Node auf [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0). Electrum-Wallets erhalten jetzt Updates, wenn ausstehende Zahlungen ersetzt oder verworfen werden. JSON-RPC ist bereits beim Aufholen verfügbar. Warte auf die **Bereitschaft**, bevor du Clients verbindest, die einen synchronisierten Node benötigen.
- **Peer-Einstellungen → Eingehende I2P-Verbindungen zulassen** gibt dem Node eine dauerhafte I2P-Adresse, wenn I2P im Standardmodus aktiv ist. Gespeicherte manuelle I2P-Peers werden auf Port 0 umgestellt.
- **Vor dem Update:** Der Node öffnet die bestehenden Blockchain-Daten auf demselben Volume. StartOS blockiert ein Downgrade auf diesem Volume. Bewahre eine separate Kopie oder einen Snapshot des Datenverzeichnisses auf, wenn du zu 0.10 zurückkehren möchtest, insbesondere wenn du Pruning oder den Adressindex nutzt. Reguläre StartOS-Sicherungen enthalten keine Blockchain-Daten oder Indizes. Bei einer Wiederherstellung auf einem leeren Volume ist eine erneute Synchronisierung nötig.
- Wenn du den Adressindex benötigst, empfiehlt das Projekt einen einmaligen Neuaufbau, um seltene Fälle fehlender Zahlungen zu korrigieren. Wähle in StartOS **Wiederherstellung → Adressverlauf neu erstellen**. Adressabfragen sind während des Neuaufbaus nicht verfügbar. Er kann mehrere Stunden dauern.`,
    pl_PL: `- Zaktualizuj węzeł Testnet5 do [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0). Portfele Electrum otrzymują aktualizacje, gdy oczekujące płatności zostaną zastąpione lub odrzucone. JSON-RPC jest dostępne podczas nadrabiania zaległości. Zaczekaj na **Gotowość**, zanim połączysz klientów wymagających zsynchronizowanego węzła.
- **Ustawienia peerów → Zezwalaj na przychodzące połączenia I2P** daje węzłowi stały adres I2P, gdy I2P działa w trybie standardowym. Zapisane ręczne peery I2P przechodzą na port 0.
- **Przed aktualizacją:** Węzeł otwiera istniejące dane łańcucha na tym samym woluminie. StartOS blokuje powrót do poprzedniej wersji na tym woluminie. Zachowaj osobną kopię lub migawkę katalogu danych, jeśli chcesz wrócić do wersji 0.10, szczególnie gdy korzystasz z przycinania lub indeksu adresów. Zwykłe kopie StartOS pomijają dane łańcucha i indeksy, więc przywrócenie na pusty wolumin wymaga ponownej synchronizacji.
- Jeśli korzystasz z indeksu adresów, projekt zaleca jego jednorazową odbudowę, aby naprawić rzadkie przypadki pominiętych płatności. W StartOS wybierz **Środki odzyskiwania → Odbuduj historię adresów**. Zapytania o adresy są niedostępne w trakcie odbudowy, która może potrwać kilka godzin.`,
    fr_FR: `- Mettez le nœud Testnet5 à jour vers [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0). Les portefeuilles Electrum sont avertis quand un paiement en attente est remplacé ou supprimé. JSON-RPC est accessible pendant le rattrapage. Attendez l’état **Disponibilité** avant de connecter les clients qui ont besoin d’un nœud synchronisé.
- **Réglages des pairs → Accepter les connexions I2P entrantes** donne au nœud une adresse I2P persistante quand I2P est activé en mode Standard. Les pairs I2P saisis manuellement passent au port 0.
- **Avant la mise à jour :** Le nœud ouvre les données de chaîne existantes sur le même volume. StartOS bloque le retour à l’ancienne version sur ce volume. Conservez une copie distincte ou un instantané du répertoire de données si vous devez revenir à la version 0.10, surtout si vous utilisez l’élagage ou l’index d’adresses. Les sauvegardes StartOS ordinaires omettent les données de chaîne et les index. Une restauration sur un volume vide exige donc une nouvelle synchronisation.
- Si vous utilisez l’index d’adresses, le projet recommande de le reconstruire une fois pour corriger de rares paiements manquants. Dans StartOS, utilisez **Récupération → Reconstruire l’historique des adresses**. Les recherches d’adresses sont indisponibles pendant cette opération, qui peut prendre plusieurs heures.`,
  },
  migrations: {
    up: async ({ effects }) => {
      await nodeConfig.update(
        effects,
        (config) =>
          config && {
            ...config,
            connect: config.connect.map((peer) =>
              peer.replace(/^([a-z2-7]{52}\.b32\.i2p):[0-9]+$/i, '$1:0'),
            ),
          },
      )
    },
    down: IMPOSSIBLE,
  },
})
