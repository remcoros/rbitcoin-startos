import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { nodeConfig } from '../fileModels/rbitcoin.conf'

export const v_0_10_99_1 = VersionInfo.of({
  version: '0.10.99:1',
  releaseNotes: {
    en_US: `- Enable **Accept incoming I2P connections** in **Peer Settings** to let peers reach your node at a persistent I2P address. Saved manual I2P peers are updated to use port 0.
- Automatic outgoing peer selection gives each available network a chance.
- \`getpeerinfo\` reports incoming peers on the dedicated Tor listener as \`onion\`.
- The node limits excessive P2P handshake traffic. RPC and REST block reads by hash stay tied to the requested block during a chain reorganization.

**Before upgrading**

Keep a separate copy or snapshot of the data directory if you need to roll back. This update cannot be downgraded in place. A regular StartOS backup excludes chain data and indexes.

[Upstream release notes](https://github.com/rbitcoin-org/rbitcoin/releases)`,
    es_ES: `- Activa **Aceptar conexiones I2P entrantes** en **Ajustes de pares** para que otros pares puedan acceder a tu nodo mediante una dirección I2P persistente. Los pares I2P guardados manualmente se actualizan para usar el puerto 0.
- Al elegir pares para conexiones salientes automáticas, se tiene en cuenta cada red disponible.
- \`getpeerinfo\` indica \`onion\` para los pares que se conectan al puerto de escucha dedicado a Tor.
- El nodo limita el tráfico excesivo durante el inicio de las conexiones P2P. Las consultas de bloques por hash mediante RPC y REST siguen vinculadas al bloque solicitado durante una reorganización de la cadena.

**Antes de actualizar**

Guarda una copia separada o una instantánea del directorio de datos si necesitas volver a la versión anterior. Esta actualización no se puede revertir sobre el mismo directorio. Una copia de seguridad normal de StartOS omite los datos de la cadena y los índices.

[Notas de la versión de rbitcoin](https://github.com/rbitcoin-org/rbitcoin/releases)`,
    de_DE: `- Aktiviere **Eingehende I2P-Verbindungen zulassen** in den **Peer-Einstellungen**, damit Peers deinen Knoten unter einer dauerhaften I2P-Adresse erreichen können. Gespeicherte manuelle I2P-Peers werden auf Port 0 umgestellt.
- Bei der automatischen Auswahl ausgehender Peers wird jedes verfügbare Netzwerk berücksichtigt.
- \`getpeerinfo\` meldet eingehende Peers am separaten Tor-Listener als \`onion\`.
- Der Knoten begrenzt übermäßigen Datenverkehr beim P2P-Verbindungsaufbau. Blockabfragen per Hash über RPC und REST bleiben auch bei einer Reorganisation der Kette an den angeforderten Block gebunden.

**Vor dem Update**

Erstelle eine separate Kopie oder einen Snapshot des Datenverzeichnisses, falls du zur vorherigen Version zurückkehren möchtest. Ein Downgrade mit demselben Datenverzeichnis ist nicht möglich. Eine reguläre StartOS-Sicherung enthält keine Kettendaten oder Indizes.

[Versionshinweise von rbitcoin](https://github.com/rbitcoin-org/rbitcoin/releases)`,
    pl_PL: `- Włącz **Zezwalaj na przychodzące połączenia I2P** w sekcji **Ustawienia peerów**, aby inne węzły mogły dotrzeć do Twojego węzła pod stałym adresem I2P. Port w zapisanych ręcznie adresach peerów I2P jest zmieniany na 0.
- Przy automatycznym wyborze peerów do połączeń wychodzących uwzględniana jest każda dostępna sieć.
- \`getpeerinfo\` oznacza jako \`onion\` peery łączące się przez dedykowany port nasłuchu Tor.
- Węzeł ogranicza nadmierny ruch podczas nawiązywania połączeń P2P. Zapytania RPC i REST o blok wskazany skrótem pozostają związane z żądanym blokiem podczas reorganizacji łańcucha.

**Przed aktualizacją**

Zachowaj osobną kopię lub migawkę katalogu danych, jeśli chcesz móc wrócić do wcześniejszej wersji. Powrót z użyciem tego samego katalogu danych jest niemożliwy. Standardowa kopia zapasowa StartOS pomija dane łańcucha i indeksy.

[Informacje o wydaniach rbitcoin](https://github.com/rbitcoin-org/rbitcoin/releases)`,
    fr_FR: `- Activez **Accepter les connexions I2P entrantes** dans les **Réglages des pairs** pour que les pairs puissent joindre votre nœud à une adresse I2P persistante. Les pairs I2P enregistrés manuellement sont mis à jour pour utiliser le port 0.
- La sélection automatique des pairs sortants tient compte de chaque réseau disponible.
- \`getpeerinfo\` indique \`onion\` pour les pairs qui se connectent au port d’écoute dédié à Tor.
- Le nœud limite le trafic excessif lors de l’établissement des connexions P2P. Les lectures de blocs par hachage via RPC et REST restent liées au bloc demandé lors d’une réorganisation de la chaîne.

**Avant la mise à jour**

Conservez une copie distincte ou un instantané du répertoire de données si vous devez revenir à une version précédente. Le retour en arrière avec le même répertoire de données est impossible. Une sauvegarde StartOS standard exclut les données de la chaîne et les index.

[Notes de version de rbitcoin](https://github.com/rbitcoin-org/rbitcoin/releases)`,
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
