import { execFile } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const resumeWatchDir = path.resolve(__dirname, 'resume')
const syncScriptPath = path.resolve(__dirname, 'scripts', 'syncResume.mjs')

function runResumeSync(): Promise<void> {
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [syncScriptPath], (err, stdout, stderr) => {
      if (stdout?.trim()) console.log(stdout.trim())
      if (stderr?.trim()) console.error(stderr.trim())
      if (err) reject(err)
      else resolve()
    })
  })
}

function resumeFolderSyncPlugin(): Plugin {
  return {
    name: 'resume-folder-sync',
    configureServer(server) {
      server.watcher.add(resumeWatchDir)

      let timer: ReturnType<typeof setTimeout> | undefined
      const triggerSync = (filePath: string) => {
        if (!filePath.startsWith(resumeWatchDir)) return
        const base = path.basename(filePath).toLowerCase()
        if (base === 'readme.md' || base === 'readme.txt') return
        clearTimeout(timer)
        timer = setTimeout(async () => {
          try {
            await runResumeSync()
            server.ws.send({ type: 'full-reload' })
          } catch (err) {
            console.error('[resume-sync] Error syncing resume folder:', err)
          }
        }, 250)
      }

      server.watcher.on('add', triggerSync)
      server.watcher.on('change', triggerSync)
      server.watcher.on('unlink', triggerSync)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), resumeFolderSyncPlugin()],
})
