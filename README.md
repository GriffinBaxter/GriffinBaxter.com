# GriffinBaxter.com

Personal portfolio built with TypeScript, [Next.js](https://nextjs.org/) (App Router), and [Tailwind CSS](https://tailwindcss.com). Originally generated from [Create T3 App](https://create.t3.gg/).

## Getting started

Requires Node.js 24.

Install dependencies:

```bash
npm install
```

Create a `.env` file from `.env.example` and fill in the values:

| Variable                         | Purpose                                            |
| -------------------------------- | -------------------------------------------------- |
| `NEXT_PUBLIC_UPLOADTHING_APP_ID` | UploadThing app used to resolve project images     |
| `NEXT_PUBLIC_WEB3FORMS_KEY`      | Web3Forms access key for the contact form          |
| `CONTENT_REPO`                   | GitHub repository that stores the Markdown content |
| `CONTENT_PAT`                    | GitHub token with read access to the content repo  |

Start the development server:

```bash
npm run dev
```

Portfolio content is downloaded into `src/content` before a production build. Run `npm run content:fetch` to refresh it manually.

## Scripts

| Command             | Description                                 |
| ------------------- | ------------------------------------------- |
| `npm run dev`       | Start the development server                |
| `npm run build`     | Fetch content and create a production build |
| `npm run start`     | Serve the production build                  |
| `npm run lint`      | Run ESLint                                  |
| `npm run typecheck` | Run the TypeScript compiler                 |
| `npm run format`    | Check formatting with Prettier              |
| `npm run check`     | Run formatting, linting, and typechecking   |

Content frontmatter is validated at build time, so an invalid entry fails the build with the file and field that need fixing.
