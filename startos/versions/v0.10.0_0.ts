import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

export const v_0_10_0_0 = VersionInfo.of({
  version: '0.10.0:0',
  releaseNotes: {
    en_US: `- Update to [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- The node converts the existing database to schema 31 in place and blocks downgrades. To preserve the old database, keep a full pre-upgrade backup on a separate backup target or in a snapshot. New backups omit chain data and indexes, even when they replace a full backup on the same target. Restoring one onto an empty volume requires syncing the chain and rebuilding indexes.
- If your 0.9.1 database already connected a block with the invalid re-spend described in the upstream advisory, use **Recovery → Resync from scratch**. [rbitcoin 0.9.2 advisory](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.9.2)
- rbitcoin can advertise public addresses to direct peers and its onion address to Tor peers at the same time. If you use Tor, update it to 0.4.9.17:4 or later. Your onion hostname can stay the same while its external port changes to 8333. After updating, check the Tor section of the P2P interface and update any saved or shared peer addresses if the port changed.
- Dependent services can read the RPC cookie from a dedicated volume and request the rbitcoin settings they need.`,
    es_ES: `- Actualización a [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- El nodo convierte la base de datos existente al esquema 31 en el mismo volumen e impide volver a una versión anterior. Para conservar la base de datos anterior, guarda una copia de seguridad completa hecha antes de actualizar en un destino de copia separado o en una instantánea. Las nuevas copias omiten los datos de la cadena y los índices, incluso si sustituyen a una copia completa en el mismo destino. Al restaurar una de estas copias en un volumen vacío, tendrás que sincronizar la cadena y reconstruir los índices.
- Si tu base de datos de 0.9.1 ya conectó un bloque con el doble gasto inválido descrito en el aviso del proyecto, usa **Recuperación → Sincronizar de nuevo**. [Aviso de rbitcoin 0.9.2](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.9.2)
- rbitcoin puede anunciar las direcciones públicas a los pares directos y la dirección onion a los pares de Tor al mismo tiempo. Si usas Tor, actualízalo a 0.4.9.17:4 o posterior. El nombre de host onion puede seguir siendo el mismo aunque el puerto externo cambie a 8333. Tras actualizar, comprueba la sección Tor de la interfaz P2P y actualiza las direcciones de pares que hayas guardado o compartido si cambió el puerto.
- Los servicios dependientes pueden leer la cookie RPC desde un volumen dedicado y solicitar los ajustes de rbitcoin que necesitan.`,
    de_DE: `- Aktualisierung auf [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- Der Knoten wandelt die bestehende Datenbank direkt in Schema 31 um und sperrt Downgrades. Wenn du die alte Datenbank behalten möchtest, bewahre eine vollständige Sicherung von vor dem Update auf einem separaten Sicherungsziel oder in einem Snapshot auf. Neue Sicherungen lassen Kettendaten und Indizes aus, auch wenn sie eine vollständige Sicherung am selben Ziel ersetzen. Bei der Wiederherstellung auf einem leeren Volume musst du die Blockchain synchronisieren und die Indizes neu aufbauen.
- Falls deine Datenbank aus 0.9.1 bereits einen Block mit der im Upstream-Hinweis beschriebenen ungültigen Doppelausgabe übernommen hat, wähle **Wiederherstellung → Erneut synchronisieren**. [Hinweis zu rbitcoin 0.9.2](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.9.2)
- rbitcoin kann direkt verbundenen Peers seine öffentlichen Adressen und Tor-Peers gleichzeitig seine Onion-Adresse ankündigen. Wenn du Tor nutzt, aktualisiere es auf 0.4.9.17:4 oder neuer. Der Onion-Hostname kann gleich bleiben, während der externe Port auf 8333 wechselt. Prüfe nach dem Update den Tor-Bereich der P2P-Schnittstelle und aktualisiere gespeicherte oder geteilte Peer-Adressen, wenn sich der Port geändert hat.
- Abhängige Dienste können das RPC-Cookie aus einem eigenen Volume lesen und die benötigten rbitcoin-Einstellungen anfordern.`,
    pl_PL: `- Aktualizacja do [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- Węzeł przekształca istniejącą bazę danych na miejscu do schematu 31 i blokuje powrót do starszej wersji. Aby zachować starą bazę danych, przechowaj pełną kopię zapasową sprzed aktualizacji w osobnej lokalizacji kopii zapasowych lub w migawce. Nowe kopie pomijają dane łańcucha i indeksy, nawet gdy zastępują pełną kopię w tej samej lokalizacji. Przywrócenie takiej kopii na pustym woluminie wymaga synchronizacji łańcucha i odbudowy indeksów.
- Jeśli baza danych z wersji 0.9.1 już dołączyła blok z nieprawidłowym podwójnym wydaniem opisanym w komunikacie projektu, wybierz **Środki odzyskiwania → Synchronizuj od nowa**. [Komunikat dotyczący rbitcoin 0.9.2](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.9.2)
- rbitcoin może jednocześnie ogłaszać adresy publiczne węzłom połączonym bezpośrednio i adres onion węzłom Tor. Jeśli używasz Tora, zaktualizuj go do wersji 0.4.9.17:4 lub nowszej. Nazwa hosta onion może pozostać bez zmian, a port zewnętrzny może zmienić się na 8333. Po aktualizacji sprawdź sekcję Tor interfejsu P2P i zaktualizuj zapisane lub udostępnione adresy węzłów, jeśli port się zmienił.
- Usługi zależne mogą odczytywać plik cookie RPC z osobnego woluminu i prosić o wymagane ustawienia rbitcoin.`,
    fr_FR: `- Mise à jour vers [rbitcoin 0.10.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.10.0).
- Le nœud convertit la base de données existante sur place au schéma 31 et bloque le retour à une version antérieure. Pour conserver l’ancienne base, gardez une sauvegarde complète effectuée avant la mise à jour sur une destination de sauvegarde distincte ou dans un instantané. Les nouvelles sauvegardes omettent les données de chaîne et les index, même si elles remplacent une sauvegarde complète sur la même destination. Restaurer une telle sauvegarde sur un volume vide exige de synchroniser la chaîne et de reconstruire les index.
- Si votre base de données de la version 0.9.1 a déjà connecté un bloc contenant la double dépense invalide décrite dans l’avis du projet, utilisez **Récupération → Resynchroniser depuis le début**. [Avis concernant rbitcoin 0.9.2](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.9.2)
- rbitcoin peut annoncer simultanément ses adresses publiques aux pairs connectés directement et son adresse onion aux pairs Tor. Si vous utilisez Tor, mettez-le à jour vers la version 0.4.9.17:4 ou ultérieure. Le nom d’hôte onion peut rester le même alors que le port externe passe à 8333. Après la mise à jour, vérifiez la section Tor de l’interface P2P et actualisez les adresses de pairs enregistrées ou partagées si le port a changé.
- Les services dépendants peuvent lire le cookie RPC sur un volume dédié et demander les réglages de rbitcoin dont ils ont besoin.`,
  },
  migrations: {
    up: async ({ effects }) => {
      await sdk.action.clearTask(effects, `${sdk.manifest.id}:peers`)
    },
    down: IMPOSSIBLE,
  },
})
