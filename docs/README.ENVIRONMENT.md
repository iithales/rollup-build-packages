# Environment Variables

Configuration is loaded by `scripts/env.mjs` with zero external dependencies using standard precedence:

```text
process.env (shell) > .env.local (git-ignored) > .env (committed defaults)
```

## Supported Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `APP_TITLE` | `Nova plus` | Playground title metadata. |
| `DEV_SERVER_PORT` | `10000` | Port for the local `npm run dev` playground server. |
| `DEV_SERVER_HOST` | `0.0.0.0` | Host interface bound by the local dev server. |
| `DEV_SERVER_OPEN` | `false` | Whether to open a browser automatically when running `npm run dev`. |
| `BUILD_IDENTIFY` | *(empty)* | Optional prefix prepended to `BUILD_OUTPUT_DIR` (e.g., `__` produces `__dist`). |
| `BUILD_OUTPUT_DIR` | `dist` | Target output directory for Rollup bundles, `.d.ts`, and generated `package.json`. |
| `BUILD_DECLARATION_DIR` | *(empty)* | Optional subdirectory inside the output directory for `.d.ts` files. |

### Rollup Build Feature Flags

| Variable | Default | Purpose |
| --- | --- | --- |
| `EXTRACT_CSS` | `false` | Set `EXTRACT_CSS=true` to extract minified `style.css` files instead of injecting CSS into JS bundles. |
| `COMPRESS` | `true` | Set `COMPRESS=false` to skip Brotli (`.br`) pre-compression during production builds. |
| `ANALYZE` | `true` | Set `ANALYZE=false` to skip generating `examples/assets/visualizer.html`. |
| `NPM_OTP` | *(unset)* | 6-digit 2FA one-time password forwarded as `--otp=<code>` by `scripts/publish.mjs`. |

### Migration Compatibility

For convenience when migrating from `vite-build-packages`, `scripts/env.mjs` also accepts `VITE_APP_BUILD_IDENTIFY` and `VITE_APP_BUILD_OUTPUTDIR` as fallbacks if `BUILD_IDENTIFY` / `BUILD_OUTPUT_DIR` are unset.

## Example `.env.local`

```dotenv
BUILD_IDENTIFY=__
BUILD_OUTPUT_DIR=dist
# Resolved output directory: __dist
```

## Guidelines

- Never store npm tokens, credentials, or secrets in `.env` or `.env.local`.
- Production builds automatically clean the resolved output directory before writing new artifacts.
- If you customize `BUILD_OUTPUT_DIR` to a name other than `dist` or `__dist`, add it to `.gitignore`.
