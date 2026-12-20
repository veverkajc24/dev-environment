#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

export function gh(args, input) {
  const result = spawnSync('gh', args, { input, encoding: 'utf8', shell: false })
  if (result.error || result.status !== 0) {
    throw new Error(result.error?.message || result.stderr?.trim() || 'GitHub CLI failed')
  }
  return result.stdout.trim()
}

export const mainRuleset = {
  name: 'Protect main',
  target: 'branch',
  enforcement: 'active',
  bypass_actors: [],
  conditions: { ref_name: { include: ['refs/heads/main'], exclude: [] } },
  rules: [
    { type: 'deletion' },
    { type: 'non_fast_forward' },
    {
      type: 'pull_request',
      parameters: {
        required_approving_review_count: 0,
        dismiss_stale_reviews_on_push: true,
        require_code_owner_review: false,
        require_last_push_approval: false,
        required_review_thread_resolution: true,
      },
    },
    {
      type: 'required_status_checks',
      parameters: {
        strict_required_status_checks_policy: true,
        required_status_checks: [{ context: 'ci' }],
      },
    },
  ],
}

export function protectMain(repo) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('Expected OWNER/REPO')
  const existing = JSON.parse(gh(['api', '--paginate', '--slurp', `repos/${repo}/rulesets`]))
    .flat().find(rule => rule.name === mainRuleset.name)
  const endpoint = `repos/${repo}/rulesets${existing ? '/' + existing.id : ''}`
  const args = ['api', '--method', existing ? 'PUT' : 'POST', endpoint, '--input', '-']
  const result = JSON.parse(gh(args, JSON.stringify(mainRuleset)))
  if (result.enforcement !== 'active') throw new Error('Ruleset did not become active')
  return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = protectMain(process.argv[2] || '')
    console.log(`Active ruleset: ${result.name} (#${result.id})`)
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
