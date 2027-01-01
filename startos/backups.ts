import { sdk } from './sdk'

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('startos').addSync({
    dataPath: '/media/startos/volumes/main/',
    backupPath: '/media/startos/backup/main/',
    options: { exclude: ['/datadir/store'] },
    // The exclusion applies in both directions. Disable deletion during restore
    // to preserve any chain store already on disk.
    restoreOptions: { delete: false },
  }),
)
