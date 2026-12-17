This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Testing

End-to-end tests use [Playwright](https://playwright.dev) in a real browser, against a production build (the config builds and starts the app on port 3100 by itself).

```bash
npx playwright install chromium   # first time only: downloads the browser
npm run test:e2e                  # all e2e tests
npx playwright test -g Jordan     # only tests whose name matches
```

- 3D tests render with software WebGL (no GPU needed): 10 s to 2 min each, 2 at a time (more overloads the CPU); the whole suite takes ~6 min
- On failure, screenshots and a trace are saved in `test-results/` (the next run clears it)

After a merge, run the same tests against the live site (no local build):

```bash
npm run test:e2e:live                                     # all tests, live
npm run test:e2e:live -- -g "Back leaves" --repeat-each 30  # one test, 30 times
```

Each live run keeps its results in its own folder, `test-results-live/<date>_<time>/`, so a rerun can't delete the trace of an earlier failure. Open a trace with `npx playwright show-trace <folder>/<test>/trace.zip`.

Unit tests use [Vitest](https://vitest.dev) for plain logic, with no browser: the store filters (`lib/storeQuery.ts`), the checkout rules (`lib/checkoutValidation.ts`) and the cart (`store/useCartStore.ts`). Each lives next to its code as `*.test.ts`; Playwright's `e2e/*.spec.ts` are separate.

```bash
npm test                  # all unit tests, once (under 1 s)
npx vitest                # watch mode: reruns on every save
npx vitest run storeQuery # only files whose name matches
```

## Scripts

Before a pull request, all of these must pass:

```bash
npm run lint           # ESLint (Next.js rules + TypeScript): 0 errors
npm run typecheck      # TypeScript, no output files
npm run format:check   # Prettier: is every file formatted?
npm test               # Vitest unit tests (see Testing)
npm run test:e2e       # Playwright (see Testing)
```

- `npm run format`: formats every file with Prettier (default settings; ignored files in `.prettierignore`)
- `scripts/compress-models.sh model.glb [more.glb ...]`: compresses 3D models in place (WebP textures, then meshopt). Keeps the original if the result is not smaller. Why: [docs/decisions/0001](docs/decisions/0001-meshopt-for-3d-models.md)

## Docs

- [docs/DEVLOG.md](docs/DEVLOG.md): what changed, session by session
- [docs/DEBUG.md](docs/DEBUG.md): solved bugs and lessons
- [docs/decisions/](docs/decisions/): decision records (ADRs)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
