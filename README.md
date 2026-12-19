# GriffinBaxter.com

Personal portfolio built with TypeScript and [Next.js](https://nextjs.org/) (App Router). Originally generated from [Create T3 App](https://create.t3.gg/).

## Getting started

Requires Node.js 24.

Install dependencies:

```bash
npm install
```

Create a `.env` file from `.env.example` and fill in the values:

| Variable                         | Purpose                                                    |
| -------------------------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_UPLOADTHING_APP_ID` | UploadThing app used to resolve project images             |
| `NEXT_PUBLIC_WEB3FORMS_KEY`      | Web3Forms access key for the contact form                  |
| `CONTENT_REPO`                   | GitHub repository that stores the Markdown content         |
| `CONTENT_PAT`                    | GitHub token with read access to the content repository    |
| `CONTENT_REF`                    | Optional content branch, tag or commit. Defaults to `main` |
| `LOCAL_CONTENT_DIR`              | Local content checkout used by `npm run dev:local`         |

Start the development server:

```bash
npm run dev
```

Production builds download one tarball from the content repository into `src/content` before building. Run `npm run content:fetch` to refresh it manually.

To preview a local content checkout, set `LOCAL_CONTENT_DIR` in `.env` to that directory and run `npm run dev:local`. It reads Markdown and media directly from that checkout, overlays pending images and refreshes the browser when files change.

## Scripts

| Command                  | Description                                                   |
| ------------------------ | ------------------------------------------------------------- |
| `npm run dev`            | Start the development server                                  |
| `npm run dev:local`      | Start with a local content checkout                           |
| `npm run build`          | Fetch content and create a production build                   |
| `npm run build:content`  | Create a production build from already prepared `src/content` |
| `npm run build:fixtures` | Create a production build from synthetic fixture content      |
| `npm run start`          | Serve the production build                                    |
| `npm run lint`           | Run ESLint                                                    |
| `npm run typecheck`      | Run the TypeScript compiler                                   |
| `npm run format`         | Check formatting with Prettier                                |
| `npm run test`           | Run Vitest unit tests                                         |
| `npm run test:e2e`       | Run Playwright browser and accessibility tests                |
| `npm run check`          | Run formatting, linting, type checking and unit tests         |

Browser tests use synthetic content from `fixtures/site-content`. They start their own fixture-backed development server on port 3100 in an isolated `.next-e2e` build folder, so they can run while `npm run dev` is active.

Content frontmatter is validated at build time, so an invalid entry fails the build with the file and field that need fixing.
