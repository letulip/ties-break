#!/usr/bin/env node
// NO VIDEO, NO RAW AUDIO, NO HEAVY FILE IN GIT – the owner's rule, 18.12.2026: «проверь, чтобы
// никакие видео, большие файлы не попадали на гит. Туда только документы идут, код и вот это всё.
// Картинки, может быть, некоторые».
//
// WHY A GATE AND NOT ONLY .gitignore. The ignore rules beside this script stop an accidental
// `git add`, but an ignore is a default and `git add -f` (or a file added before the rule) walks
// past it. That is exactly how four rendered clips rode into `archive/film-2026-09` on 27.10: the
// September film branches had committed `tools/film/out/*.mp4`, nothing objected, and the archive
// push carried them to GitHub. This reads what git TRACKS and fails by name.
//
// WHAT IT ALLOWS. The game's own sounds are `.mp3` under `public/` (25 files, the largest 2.5 MB)
// and they ship, so mp3 is not on the list. Images are governed by .gitignore's own «deny, then
// name the exceptions» block and by this script's size limit only.
//
// THE SIZE LIMIT is a tripwire, not a budget: the largest tracked file today is the 2.5 MB theme.
// A file past it is a decision somebody has to make on purpose – raise the number in the same
// commit, with the reason.
import { execFileSync } from 'node:child_process'
import { statSync } from 'node:fs'

const FORBIDDEN = /\.(mp4|mov|mkv|webm|avi|m4v|wav|flac|aiff?|psd|zip|7z|dmg)$/i
const MAX_BYTES = 5 * 1024 * 1024

let files
try {
  files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean)
} catch {
  // No git (a bare container copy of the tree): nothing can be tracked wrongly from here. Say so
  // rather than pass silently – the build stamp's own fallback is the precedent.
  console.log('no-media: git is not available here – skipped (the PR runner and the local gate both have it)')
  process.exit(0)
}

const bad = []
for (const f of files) {
  if (FORBIDDEN.test(f)) { bad.push(`${f} – a video, raw audio or archive type`); continue }
  let size = 0
  try { size = statSync(f).size } catch { continue } // deleted in the working tree: nothing to weigh
  if (size > MAX_BYTES) bad.push(`${f} – ${(size / 1048576).toFixed(1)} MB, over the ${MAX_BYTES / 1048576} MB tripwire`)
}
if (bad.length > 0) {
  console.error('no-media: these tracked files do not belong in git (media goes to ../ties-break-media-archive or ../ties-break-video):')
  for (const b of bad) console.error('  ' + b)
  process.exit(1)
}
console.log(`no-media: ok – ${files.length} tracked files, no video, raw audio or archive, none over ${MAX_BYTES / 1048576} MB`)
