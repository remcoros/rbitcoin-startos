import * as fs from 'node:fs/promises'
import { sdk } from './sdk'

const mainBackup = '/media/startos/backup/main'
const backupDatadir = `${mainBackup}/datadir`

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('startos')
    .addSync({
      dataPath: '/media/startos/volumes/main/',
      backupPath: `${mainBackup}/`,
      options: { exclude: ['/datadir/store'] },
    })
    .setPostBackup(async () => {
      // rsync's exclusion protects the live store on restore, but it also
      // retains an inherited full store in the writable backup destination.
      const resolved = await fs.realpath(backupDatadir).catch((error) => {
        if (error.code === 'ENOENT') return null
        throw error
      })
      if (resolved === null) return
      if (resolved !== backupDatadir)
        throw new Error('Unexpected symlink in the backup chain store path')
      await fs.rm(`${backupDatadir}/store`, { recursive: true, force: true })
    }),
)
