import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.10.2:1',
  releaseNotes: {
    en_US: `- New installations use Tor by default to broadcast transactions to known IP peers when no onion peers are available. Tor must be running. Updates keep your saved routing settings.`,
    es_ES: `- Las nuevas instalaciones usan Tor de forma predeterminada para difundir transacciones a pares con direcciones IP conocidas cuando no hay pares onion disponibles. Tor debe estar en ejecución. Las actualizaciones conservan la configuración de enrutamiento guardada.`,
    de_DE: `- Neuinstallationen verwenden standardmäßig Tor, um Transaktionen an Peers mit bekannten IP-Adressen zu senden, wenn keine Onion-Peers verfügbar sind. Tor muss dafür laufen. Bei einem Update bleiben die gespeicherten Routing-Einstellungen erhalten.`,
    pl_PL: `- Nowe instalacje domyślnie używają sieci Tor, aby rozsyłać transakcje do węzłów o znanych adresach IP, gdy nie ma dostępnych węzłów onion. Usługa Tor musi być uruchomiona. Aktualizacje zachowują zapisane ustawienia routingu.`,
    fr_FR: `- Les nouvelles installations utilisent Tor par défaut pour diffuser les transactions aux pairs dont l’adresse IP est connue lorsqu’aucun pair onion n’est disponible. Tor doit être en cours d’exécution. Les mises à jour conservent vos paramètres de routage.`,
  },
  migrations: {},
})
