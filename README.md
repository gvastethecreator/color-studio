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
  <a href="LICENSE"><img alt="AGPL-3.0 license" src="https://shieldcn.dev/github/license/gvastethecreator/color-studio.svg?variant=secondary&size=xs" /></a>
</p>

<p align="center">
  A local-first workbench for color systems, CSS gradients, accessibility checks, and production-ready exports.
  <br />
  <a href="https://gvastethecreator.github.io/color-studio/"><strong>Open the live app</strong></a>
</p>

## Product tour

![Three brand colors and their shades beside light and dark app previews](docs/assets/screenshots/wall.png)

Start with **Add a color**. Paste a color or a list, then press a shade to see which text colors read on it. Press part of the preview to test the shades for that job. Drag a shade onto the part to paint it, or select the part and then the shade.

| Where | What you can do |
| --- | --- |
| Wall | Edit, rename, lock and reorder up to twelve colors. Use **How** for harmonies, chroma and lightness. Use **Tune all** to adjust the whole wall. |
| Seen by | Check red, green and blue color vision deficiencies, grayscale and glare. **Fix** proposes changes. Hold to see the original or take the changes back. |
| App | Explore the same colors in two themes. Under **Options**, change layout, type, spacing, corners and width. Edit theme colors or run your own HTML and CSS in a sandbox. |
| Charts | Try two to eight series on light and dark backgrounds. Check the issue counters when adding more series. |
| Poster and Scene | Recolor a wrestling mask or a living room. Choose **Keep this version** here, in App or in Charts, then drag the divider to compare later edits. |
| Mix | Pick four corners and blend pigments or light. Add the result to the wall. **Open → Mixer** also mixes two colors in sRGB, OKLab or OKLCH. |
| Gradient | Drag across the wall to make a linear, radial or conic gradient. Move, space or reverse up to eight stops and sample the result. |
| Picture | Drop an image to sample a pixel or extract dominant colors. Paint it with a limited palette and export PNGs or a GIMP palette for Aseprite. |
| Check a page | Paste CSS, choose a screenshot or copy a page's computed colors with the reader. Review the mapping before copying CSS. Screenshots supply colors only. |
| Open | Search, favorite, import and reuse saved colors. Inspect built-in and imported scales, or open **Contrast** to repair a pair and compare the whole palette. |

![The wall applied to the mask](docs/assets/screenshots/poster.png)

## Keep and share your work

Edits save in this browser. The app has no backend, account, sync or telemetry. Images and the page under review stay in memory. Save extracted colors to keep them. Clearing browser storage removes local work.

- Select an output and a format in the footer. **See all** opens the complete code. Exports include CSS variables, Tailwind 4, JSON, SVG, gradient CSS, theme tokens, standalone HTML, shadcn/ui and two DTCG color files for separate light and dark modes.
- **Save** keeps a palette in the library. **Copy link** includes its name and colors. A link contains no library or workspace data.
- Choose **Open → Download backup** to save the entire workspace, including the library, gradient, versions and custom source. **Restore workspace** validates the backup before replacing your work. Undo is available in the current tab.
- **Import colors** adds a color list, CSS variables, palette JSON or a library file without replacing the workspace.

## Keyboard controls

| Keys | Action |
| --- | --- |
| Arrow keys | Move across shades, adjust a gradient stop, move the mix point or compare versions. |
| Enter or Space | Choose the focused shade or part. |
| G | Add the focused shade to the gradient. |
| Space outside controls | Shuffle unlocked colors. |
| Ctrl/Cmd Z · Ctrl/Cmd Shift Z | Undo · redo. |
| Ctrl/Cmd S | Save the palette outside text fields. |
| 1–7 | Open the palette, gradient, scale, contrast, app, picture or library. |
| Escape | Close the current editor or cancel a draft. |

## Color model

Authored colors are opaque sRGB values. Inputs accept HEX, RGB, HSL, OKLab and OKLCH. Colors outside sRGB lose chroma at fixed lightness and hue. The P3 option extends CSS with a wide-gamut layer. Contrast checks use unrounded ratios. Simulated vision and outdoor glare are approximations. Test the final design with its actual content.

## Quick start

Install Node.js 22.18+, 24.11+, or 26+ and pnpm 12.31.0.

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
- The project is available under the [AGPL-3.0 license](LICENSE).

## Support

<p align="center">
  <a href="https://github.com/sponsors/gvastethecreator"><img src="https://shieldcn.dev/badge/%E2%9D%A4-sponsor+this+project-red.svg?animate=pulse" alt="Sponsor this project" /></a>
</p>

Support continued development through [GitHub Sponsors](https://github.com/sponsors/gvastethecreator) or [Ko-fi](https://ko-fi.com/gvaste).

Built with [the-kit by GVASTE](https://github.com/gvastethecreator/the-kit)
