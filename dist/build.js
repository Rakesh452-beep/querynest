// Render is currently configured with Root Directory = "dist".
// This shim builds the real Vite app in ../frontend and copies the result
// into ./dist, which is the default Publish Directory relative to rootDir.
//
// The "npm" script alias exists so that the old build command
// `yarn npm install` also resolves to this build instead of failing.
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const isWindows = process.platform === 'win32'
const npm = isWindows ? 'npm.cmd' : 'npm'
const runOptions = { stdio: 'inherit', shell: isWindows }
const frontend = path.resolve(__dirname, '..', 'frontend')
const buildOutput = path.join(frontend, 'dist')
const publishDir = path.join(__dirname, 'dist')

console.log('Installing frontend dependencies...')
execFileSync(npm, ['install'], { cwd: frontend, ...runOptions })

console.log('Building frontend...')
execFileSync(npm, ['run', 'build'], { cwd: frontend, ...runOptions })

if (!fs.existsSync(buildOutput)) {
  throw new Error(`Build finished but ${buildOutput} was not created`)
}

fs.rmSync(publishDir, { recursive: true, force: true })
fs.cpSync(buildOutput, publishDir, { recursive: true })
console.log(`Published ${buildOutput} -> ${publishDir}`)
