# Sprite Walk

A full-screen sprite-sheet animation. The scene uses the existing externally
hosted sprite and floor images, so it requires an internet connection.
When reduced motion is enabled in the operating system, the scene is still.

## Development

Use Node.js 22.13 or later in the 22.x line, Node.js 24, or Node.js 26 or later.

```sh
npm ci
npm start
```

Run `npm run lint`, `npm test`, and `npm run build` to validate changes. The
production build is written to `build/`.

Dependabot checks npm dependencies and GitHub Actions weekly. Patch and minor
updates are eligible for auto-merge only when the `build-and-test` CI check is
required on the default branch. Major updates require manual review.
