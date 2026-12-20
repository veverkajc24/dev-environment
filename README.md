# Development environment

This image provides Node 24, npm, Git, GitHub CLI, Supabase CLI and Vercel CLI. It is intended for development and agent sessions.

The publish workflow pushes to `ghcr.io/<owner>/<repository>` after changes land on main. The `v1` tag tracks the latest compatible image. For reproducibility, use the `sha-<commit>` tag or a digest in your starter's devcontainer configuration.

Docker is required to build the image. Local Supabase also requires a Docker-compatible daemon. Configure the Docker-outside-of-Docker feature in the starter to use the host daemon. Access to the Docker socket effectively grants host-level control, so use it only in trusted environments.

Publish the image before switching the starter to the published image. If the package is private, grant the developer or CI identity read access and authenticate to GHCR.

## Create an app

Run `npm link` in this repository, then run `create-my-app NAME --owner OWNER --template OWNER/app-starter`. The CLI creates and clones a private repository and applies protection to main. Private repository rulesets require a supported GitHub plan. Use `--public` to explicitly create a public repository instead.

The rules require a pull request and passing CI. Authors can merge their own pull requests. Use `node scripts/protect-main.mjs OWNER/REPO` to repair the ruleset if setup fails.
