import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.11.0:0',
  releaseNotes: {
    en_US: `- Update to [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0) from the official release image. The node syncs faster and improves compatibility with Lightning and Electrum clients.
- Enable **Accept incoming I2P connections** in **Peer Settings** to let peers reach your node at a persistent I2P address. Saved manual I2P peers use port 0. Incoming peers on the dedicated Tor listener appear as \`onion\` in \`getpeerinfo\`.
- Requires StartOS 0.4.3 or later.

**Before upgrading**

rbitcoin keeps the existing 0.10 chain store. StartOS blocks in-place downgrades: 0.10 cannot use the updated pruned data or a newly written address index. A regular StartOS backup excludes chain data and indexes. See the [upstream upgrade guide](https://github.com/rbitcoin-org/rbitcoin/blob/v0.11.0/docs/operator/setup.md#upgrade-from-010) for configuration changes and address-index guidance.`,
    es_ES: `- Actualización a [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0) con la imagen oficial. El nodo se sincroniza más rápido y mejora la compatibilidad con los clientes Lightning y Electrum.
- Activa **Aceptar conexiones I2P entrantes** en **Ajustes de pares** para que otros pares puedan acceder a tu nodo mediante una dirección I2P persistente. Los pares I2P guardados manualmente usan el puerto 0. Los pares que se conectan por el puerto dedicado a Tor aparecen como \`onion\` en \`getpeerinfo\`.
- Requiere StartOS 0.4.3 o posterior.

**Antes de actualizar**

rbitcoin conserva los datos de la cadena de 0.10. StartOS impide volver a la versión anterior sobre el mismo directorio: 0.10 no puede usar los datos podados actualizados ni un índice de direcciones recién escrito. Una copia de seguridad normal de StartOS omite los datos de la cadena y los índices. Consulta la [guía de actualización de rbitcoin](https://github.com/rbitcoin-org/rbitcoin/blob/v0.11.0/docs/operator/setup.md#upgrade-from-010) para ver los cambios de configuración y las indicaciones sobre el índice de direcciones.`,
    de_DE: `- Update auf [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0) mit dem offiziellen Release-Image. Der Knoten synchronisiert schneller und ist besser mit Lightning- und Electrum-Clients kompatibel.
- Aktiviere **Eingehende I2P-Verbindungen zulassen** in den **Peer-Einstellungen**, damit Peers deinen Knoten unter einer dauerhaften I2P-Adresse erreichen können. Gespeicherte manuelle I2P-Peers verwenden Port 0. \`getpeerinfo\` meldet eingehende Peers am separaten Tor-Listener als \`onion\`.
- Erfordert StartOS 0.4.3 oder neuer.

**Vor dem Update**

rbitcoin behält die Kettendaten aus 0.10. StartOS blockiert ein Downgrade mit demselben Datenverzeichnis: 0.10 kann weder die aktualisierten beschnittenen Daten noch einen neu geschriebenen Adressindex verwenden. Eine reguläre StartOS-Sicherung enthält keine Kettendaten oder Indizes. Hinweise zu Konfigurationsänderungen und zum Adressindex findest du in der [Update-Anleitung von rbitcoin](https://github.com/rbitcoin-org/rbitcoin/blob/v0.11.0/docs/operator/setup.md#upgrade-from-010).`,
    pl_PL: `- Aktualizacja do [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0) z oficjalnego obrazu. Węzeł synchronizuje się szybciej i lepiej współpracuje z klientami Lightning oraz Electrum.
- Włącz **Zezwalaj na przychodzące połączenia I2P** w sekcji **Ustawienia peerów**, aby inne węzły mogły dotrzeć do Twojego węzła pod stałym adresem I2P. Zapisane ręcznie adresy peerów I2P używają portu 0. \`getpeerinfo\` oznacza jako \`onion\` peery łączące się przez dedykowany port nasłuchu Tor.
- Wymaga StartOS 0.4.3 lub nowszego.

**Przed aktualizacją**

rbitcoin zachowuje dane łańcucha z wersji 0.10. StartOS blokuje powrót do poprzedniej wersji na tym samym katalogu danych: 0.10 nie obsługuje zaktualizowanych przyciętych danych ani nowo zapisanego indeksu adresów. Standardowa kopia zapasowa StartOS pomija dane łańcucha i indeksy. Zmiany konfiguracji i wskazówki dotyczące indeksu adresów znajdziesz w [przewodniku aktualizacji rbitcoin](https://github.com/rbitcoin-org/rbitcoin/blob/v0.11.0/docs/operator/setup.md#upgrade-from-010).`,
    fr_FR: `- Mise à jour vers [rbitcoin 0.11.0](https://github.com/rbitcoin-org/rbitcoin/releases/tag/v0.11.0) avec l’image officielle. Le nœud se synchronise plus vite et améliore sa compatibilité avec les clients Lightning et Electrum.
- Activez **Accepter les connexions I2P entrantes** dans les **Réglages des pairs** pour que les pairs puissent joindre votre nœud à une adresse I2P persistante. Les pairs I2P enregistrés manuellement utilisent le port 0. \`getpeerinfo\` indique \`onion\` pour les pairs qui se connectent au port d’écoute dédié à Tor.
- Nécessite StartOS 0.4.3 ou une version ultérieure.

**Avant la mise à jour**

rbitcoin conserve les données de chaîne de la version 0.10. StartOS bloque le retour à l’ancienne version avec le même répertoire de données : la version 0.10 ne peut pas utiliser les données élaguées mises à jour ni un index d’adresses nouvellement écrit. Une sauvegarde StartOS standard exclut les données de la chaîne et les index. Consultez le [guide de mise à jour de rbitcoin](https://github.com/rbitcoin-org/rbitcoin/blob/v0.11.0/docs/operator/setup.md#upgrade-from-010) pour les changements de configuration et les conseils sur l’index d’adresses.`,
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
