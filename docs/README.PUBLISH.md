# npm Publishing Guide

The repository root `package.json` is marked `"private": true` to prevent accidental root publication. Production builds generate a clean, self-contained publishable `package.json` and `README.md` inside the build output directory (`dist` by default), and release scripts publish directly from that directory.

## First-Time Setup

1. Create and verify an npm account.
2. Enable two-factor authentication (2FA) in your npm account settings.
3. Authenticate locally and confirm your identity:

```bash
npm login --auth-type=web
npm whoami
```

Never commit npm tokens into `.npmrc`, `.env`, or the repository.

## Pre-Release Verification

Run the full verification pipeline from the repository root:

```bash
npm ci
npm run lint
npm run type-check
npm test
npm run build
npm run test:dist
```

Preview the exact tarball and publish payload without uploading:

```bash
npm run pub:node -- --dry-run
```

The tarball should only contain `es/`, `lib/`, `components/`, `utils/`, `*.d.ts`, `*.d.ts.map`, `package.json`, and `README.md` — never `packages/`, `scripts/`, `examples/`, `tests/`, or `.env`.

## Versioning & Publishing

Bump version, build with Rollup, and publish in one step:

```bash
npm run pub:patch  # 1.1.1 -> 1.1.2
npm run pub:minor  # 1.1.1 -> 1.2.0
npm run pub:major  # 1.1.1 -> 2.0.0
```

Push the version commit and Git tag afterward:

```bash
git push --follow-tags
```

To publish the current version without bumping:

```bash
npm run pub
```

Do **not** run `npm publish` from the repository root.

## 2FA / OTP Support

Pass your 6-digit authenticator code via `NPM_OTP`:

```bash
NPM_OTP=123456 npm run pub:patch
```

If the version was already bumped and built, publish the existing build output directly without re-bumping:

```bash
NPM_OTP=123456 npm run pub:node
```

Extra npm flags can also be forwarded (e.g. `--dry-run`, `--tag=next`):

```bash
npm run pub:node -- --tag=next
```

## Post-Publish Verification

```bash
npm view nova-plus-rollup version
npm view nova-plus-rollup dist-tags
```

## Troubleshooting

- **Package version already exists**: npm forbids overwriting a published version; bump the version and republish rather than relying on `npm unpublish`.
- **Permission error (`403`)**: verify `npm whoami` matches a maintainer of the package name, or publish under a personal scope (e.g., `@your-name/nova-plus-rollup`).
- **OTP expired (`EOTP`)**: re-run `NPM_OTP=<new-code> npm run pub:node` without repeating `pub:patch`.
