# Expressive Profile

GitHub profile README generator in the dark Neo-Ukiyo **Sala** style from [Melomaniac](https://github.com/Brimx/Melomaniac). A GitHub Action refreshes the profile's repository and activity data.

Forked from [metawka/expressive-profile](https://github.com/metawka/expressive-profile).

## Features

- Blocks: header, socials, about, tech stack, project cards, activity, streak, divider, link buttons.
- Live preview with editing by click, drag to reorder, hiding blocks.
- Sala-only SVG assets, with a vinyl avatar, hanko seals, paper accents and seigaiha. Fonts are embedded in the SVGs.
- One optional full-width featured project, followed by a two-column grid.
- Animations respect `motion: false` and the reader's reduced-motion preference.
- Icon search across Material Symbols and Simple Icons.
- Templates, a shareable link to a setup and a "make one like this" page for any profile built with the generator.
- English and Russian interface.

## Usage

1. Start the fork's editor with `npm run dev` and enter a GitHub username.
2. Set up the blocks and press **Download**.
3. **Install to GitHub** signs in with a GitHub code, creates the profile repository and uploads the files.

Manual setup: **Download archive** gives a ZIP for a public repository named exactly like the username. All files from it are uploaded to that repository, including the `.github` and `.profile` folders.

Signing in uses the GitHub device flow with the `public_repo` and `workflow` scopes. The token stays in the browser tab and is used only for this upload. The sign-in proxy is open source, see [`proxy/`](proxy). If the repository already has a README, the generator asks before replacing it.

The first workflow run replaces the preview data with live GitHub data. Scheduled runs commit only when the generated files or data change.

To change the profile later, edit `profile.json` in the repository or set it up again on the site and upload the new `profile.json`.

Set `"scheme": "sala"` in `profile.json`. Under `projects`, select `"source": "manual"` and list the repository names in `repos`, or use `"source": "pinned"`. Set `projects.featured` to a repository name from that selection (for example, `"Melomaniac"`) to move it to the first, full-width row. Set `projects.featuredImage` to a repository-relative screenshot (for example, `"assets/melomaniac-playback.webp"`) to show it under the featured project. Older profiles also render in Sala.

## Action

The archive contains this workflow:

```yaml
name: Expressive Profile

on:
  schedule:
    - cron: "17 * * * *"
  workflow_dispatch:
  push:
    paths:
      - profile.json
      - .profile/icons.json
      - .github/workflows/expressive-profile.yml

permissions:
  contents: write

jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: Brimx/expressive-profile@sala-v1
        with:
          token: ${{ secrets.PROFILE_TOKEN || github.token }}
```

| Input | Default | Description |
| --- | --- | --- |
| `token` | `github.token` | Token for the GitHub API |
| `commit-message` | `Updated profile` | Message of update commits |

With the default token the language chart counts public repositories only. Private repositories are counted with a personal access token saved as the `PROFILE_TOKEN` secret.

## Privacy

The generator site counts visits with [GoatCounter](https://www.goatcounter.com/) on `metawka.github.io` only. No cookies are used and no personal data is stored.

## Development

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

`npm run build` builds the site into `dist` and the Action renderer into `action/render.mjs`.

To render locally, run the bundled renderer from the directory containing `profile.json`:

```bash
GITHUB_TOKEN="$(gh auth token)" node /path/to/expressive-profile/action/render.mjs
```

The Stack Sans and IBM Plex Mono WOFF2 subsets in [`fonts/`](fonts) cover Latin text, accents and common punctuation. The Plex-derived subset is named **Profile Mono** to respect its reserved font name. Both upstream SIL Open Font Licenses are included.

The `proxy` folder contains the sign-in proxy deployed on Vercel. It forwards two device flow requests to GitHub and stores nothing.

## License

The code is under the [MIT License](LICENSE).

- Stack Sans: SIL Open Font License, see `fonts/OFL-StackSans.txt`.
- IBM Plex Mono: SIL Open Font License, see `fonts/OFL-IBMPlexMono.txt`.
- Material Symbols: Apache License 2.0.
- Simple Icons: CC0 1.0. Brand icons belong to their owners.
