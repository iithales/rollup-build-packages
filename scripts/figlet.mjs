import fs from 'node:fs'
import path from 'node:path'
import figlet from 'figlet'
import { resolveBuildPaths, rootDir } from './env.mjs'

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function centerLines(lines, width) {
  return lines
    .map((line) => {
      const pad = Math.floor((width - line.length) / 2)
      return `${' '.repeat(pad > 0 ? pad : 0)}${line}`
    })
    .join('\n')
}

export function renderBanner({ isBuild = Boolean(process.argv[2]), columns = process.stdout.columns || 80 } = {}) {
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'))
  const { relativeOutputDir } = resolveBuildPaths()
  const { name, version, author, description } = pkg

  const art = figlet.textSync(name.replace(/-/g, '  '), {
    font: 'Standard',
    horizontalLayout: 'full'
  })
  const centeredArt = centerLines(art.split('\n'), columns)

  const tokens = ['The', name, 'Version', version, 'ESM', 'and', 'CJS', 'Standard']
  if (!isBuild) {
    tokens.push('upload', 'success')
  }
  const underline = tokens.map((token) => '='.repeat(token.length)).join(' ')
  const label = isBuild ? 'end time' : 'upload time'

  const infoLines = [
    tokens.join(' '),
    underline,
    description,
    `build source is located in root/${relativeOutputDir}`,
    `${label}: ${formatTimestamp()}  author: ${author}`
  ]
  const centeredInfo = centerLines(infoLines, columns)

  return `${centeredArt}\n\n${centeredInfo}`
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(rootDir, 'scripts/figlet.mjs')) {
  console.log(renderBanner())
}
