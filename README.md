<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/header/grid.svg?title=Color+Studio&subtitle=Build+palettes,+gradients,+OKLCH+scales,+and+accessible+color+pairs&logo=react&theme=orange&align=center&mode=dark" />
    <img alt="Color Studio" src="https://shieldcn.dev/header/grid.svg?title=Color+Studio&subtitle=Build+palettes,+gradients,+OKLCH+scales,+and+accessible+color+pairs&logo=react&theme=orange&align=center&mode=light" />
  </picture>
</p>

<p align="center">
  <a href="https://github.com/gvastethecreator/color-studio/actions/workflows/ci.yml"><img alt="CI status" src="https://shieldcn.dev/github/ci/gvastethecreator/color-studio.svg?workflow=CI&branch=main&variant=secondary&size=xs" /></a>
  <a href="https://github.com/gvastethecreator/color-studio/stargazers"><img alt="GitHub stars" src="https://shieldcn.dev/github/stars/gvastethecreator/color-studio.svg?variant=secondary&size=xs" /></a>
  <a href="https://github.com/gvastethecreator/color-studio/commits/main"><img alt="Last commit" src="https://shieldcn.dev/github/last-commit/gvastethecreator/color-studio.svg?variant=secondary&size=xs" /></a>
  <a href="https://gvastethecreator.github.io/color-studio/"><img alt="Live app" src="https://shieldcn.dev/badge/demo-live-e27900.svg?logo=githubpages&variant=branded&size=xs" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://shieldcn.dev/github/license/gvastethecreator/color-studio.svg?variant=secondary&size=xs" /></a>
</p>

<p align="center">
  A local-first workbench for color systems, CSS gradients, accessibility checks, and production-ready exports.
  <br />
  <a href="https://gvastethecreator.github.io/color-studio/"><strong>Open the live app</strong></a>
</p>

## Product tour

| Workspace | What you can do |
| --- | --- |
| Palette | Compose 2–12 colors, add or remove swatches without changing the others, lock favorites, reorder, explore seven harmonies, and edit HEX, RGB, HSL, OKLab or OKLCH. |
| Gradient | Build linear, radial and conic gradients with up to eight stops. Drag or use the keyboard, reverse, distribute, and choose interpolation. |
| Scale | Generate eleven shades from each palette color, tune existing presets, import custom scales, and export tokens. |
| Contrast | Check WCAG 2.2 text contrast, inspect every palette pair, repair failing foregrounds, and mix in sRGB, OKLab or OKLCH. |
| Playground | Build independent light and dark themes with 14 semantic tokens. Inspect layouts, compare versions, check contrast, and edit your own HTML and CSS. |
| Image | Extract dominant colors from local PNG, JPEG, WebP or AVIF images. Sample individual pixels and edit the extracted palette. |
| Library | Name, search, favorite, import and reuse palettes. Start from a curated direction or keep up to 200 saved palettes. |

## Design in the playground

Open **Playground** to keep your palette beside a live canvas. Use **Apply palette** to derive both themes, then edit each theme independently. Inspect a surface or text to select its token, or select a token in the inspector. Use the palette dock or color field to change it.

- Choose an interactive interface, component gallery, editorial page, poster, or your own HTML and CSS.
- Check the design at 1100, 768 or 390 pixels, or fit it to the available canvas. Compare light and dark themes side by side.
- Change typeface, type scale, corner radius and density. Use **Checks** to inspect contrast pairs and repair a failing foreground in place.
- Save up to 12 named versions with both themes and design settings. Compare a version, restore it, or undo the restore.
- Open **Custom code** to edit local HTML and CSS with theme variables. Pause the live preview or run it with **Ctrl/Cmd Enter**. Scripts, navigation and remote assets are disabled; the editor retains your original source.
- Use **Export theme** for CSS variables, DTCG 2025.10 tokens, or a standalone HTML preview. A workspace backup also keeps versions and custom source.

## Keep and share your work

Edits save on this device. The header reports saving, saved, or unavailable storage. Global undo and redo retain the latest 60 edits while the tab stays open. Sliders and text edits group nearby changes.

- Export the current palette as CSS variables, Tailwind 4 theme tokens, JSON or SVG swatches.
- Choose **Export → Workspace backup** to keep the palette, gradient, scales, playground, settings and library in one JSON file. Use **Library → Restore workspace** to bring it back. A restore can be undone during the current session.
- Use **Import colors** to add a color list, CSS variables, palette JSON or a library file without replacing the workspace.
- Copy a palette link to share its name and colors. A link contains no library or workspace data.

The app has no backend, account, sync or telemetry. Images stay in the current view's memory; save extracted palettes to keep the colors. Clearing browser storage removes local work, so use workspace backups for durable copies.

## Keyboard controls

| Keys | Action |
| --- | --- |
| `1`–`7` | Switch workspaces outside text fields. |
| `Space` | Shuffle unlocked colors in Palette, outside controls. |
| `Ctrl/Cmd Z` · `Ctrl/Cmd Shift Z` | Undo · redo. |
| `Ctrl/Cmd S` | Save the current palette to the library outside text fields. |
| Arrow keys | Select palette swatches or move the focused gradient stop. |
| `Shift` + arrow key | Move a gradient stop by 10%. |
| `Enter` · `Escape` | Apply · cancel a color field draft. |

## Color model

Authored colors are opaque sRGB HEX values. Inputs accept RGB, HSL, OKLab and OKLCH and reduce chroma at fixed lightness and hue when a color is outside sRGB. Transparency and wide-gamut document colors are not supported. CSS perceptual gradient and mix exports may use the browser's own gamut mapping.

Contrast badges use unrounded WCAG text thresholds; displayed ratios are rounded. Color vision simulation is an approximation and does not replace accessibility review.

## Quick start

Install Node.js 22.18+, 24.11+, or 26+ and pnpm 12.0.0.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

Open `http://127.0.0.1:20021`.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm run dev` | Start the development server. |
| `pnpm run check` | Check formatting, lint, and types. |
| `pnpm run test` | Run behavior tests with coverage. |
| `pnpm run build` | Build the production app. |
| `pnpm run preview` | Preview the production build. |
| `pnpm run clean` | Remove generated build and coverage output. |

VS Code exposes the same common commands in `.vscode/tasks.json`.

## Documentation

- [Documentation index](docs/README.md)
- [Architecture](docs/architecture.md)
- [Dependencies](docs/dependencies.md)
- [Security](SECURITY.md)

## Status

- pnpm is the only supported package manager.
- GitHub Pages deploys the production build from `main`.
- The project is available under the [MIT License](LICENSE).

## Support

<p align="center">
  <a href="https://github.com/sponsors/gvastethecreator"><img src="https://shieldcn.dev/badge/%E2%9D%A4-sponsor+this+project-red.svg?animate=pulse" alt="Sponsor this project" /></a>
</p>

Support continued development through [GitHub Sponsors](https://github.com/sponsors/gvastethecreator) or [Ko-fi](https://ko-fi.com/gvaste).
