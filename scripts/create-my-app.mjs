#!/usr/bin/env node
import { gh, protectMain } from './protect-main.mjs'

const args = process.argv.slice(2)
const name = args[0]
function option(flag) {
  const index = args.indexOf(flag)
  if (index < 0) return undefined
  if (!args[index + 1] || args[index + 1].startsWith('--')) throw new Error(`Missing value for ${flag}`)
  return args[index + 1]
}

try {
  if (!name || !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(name)) {
    throw new Error('Usage: create-my-app NAME [--owner OWNER] [--template OWNER/REPO] [--public]')
  }
  const owner = option('--owner') || gh(['api', 'user', '--jq', '.login'])
  const template = option('--template') || `${owner}/app-starter`
  if (!/^[\w.-]+$/.test(owner) || !/^[\w.-]+\/[\w.-]+$/.test(template)) {
    throw new Error('Invalid owner or template')
  }
  const repo = `${owner}/${name}`
  const visibility = args.includes('--public') ? '--public' : '--private'
  console.log(`Creating ${visibility.slice(2)} repository ${repo} from ${template}`)
  gh(['repo', 'create', repo, '--template', template, visibility, '--clone'])
  console.log(`Repository created and cloned. Applying main protection to ${repo}.`)
  const ruleset = protectMain(repo)
  console.log(`Done. Main is protected by ruleset #${ruleset.id}. Run: cd ${name}; npm ci; npm run dev`)
} catch (error) {
  console.error(error.message)
  console.error('If repository creation succeeded, check GitHub and run scripts/protect-main.mjs OWNER/REPO before using it.')
  process.exitCode = 1
}
