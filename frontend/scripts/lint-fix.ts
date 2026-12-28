// Fixes what can be fixed safely in the current folder, then reports what is left.
// Oxlint skips a fix that touches the same lines as another, so this takes several passes.
import { spawnSync } from 'node:child_process'

function oxlint(...args: string[]): number {
  return spawnSync(process.execPath, ['x', '--bun', 'oxlint', ...args], { stdio: 'inherit' }).status ?? 1
}

// Sort the import lines, then the names inside them.
oxlint('--fix', '--silent')
oxlint('--fix', '--silent')
// Remove unused imports. Only this rule's suggestions, because others delete code such as console calls.
oxlint('--fix-suggestions', '-A', 'all', '-D', 'no-unused-vars', '--silent')
// Tidy up after the removals and report the rest.
process.exit(oxlint('--fix'))
