# Architecture

Color Studio is a React 19 single-page color workbench. All editing, image processing and persistence run in the browser. There is no backend, account, sync or telemetry.

## Boundaries

| Layer | Responsibility |
| --- | --- |
| `src/App.tsx` | Shell, navigation, global actions and lazy workspace loading. |
| `src/components/studio/` | Seven workspaces and shared editing controls. Views receive state and callbacks. |
| `src/hooks/use-studio-session.ts` | Connects document history, persistence, tool transfers, library actions and shortcuts. |
| `src/hooks/use-document-history.ts` | React adapter for the pure history reducer. |
| `src/lib/history.ts` | Bounded undo/redo, gesture grouping and branch replacement. |
| `src/lib/palette-workflow.ts` | Palette sizes, locks, reordering, shades, role assignment, palette files and share links. |
| `src/lib/color-formats.ts`, `color-input.ts`, `studio-color.ts` | Color conversion, validated inputs, sRGB gamut fitting, harmonies and mixing. |
| `src/lib/accessibility.ts`, `contrast-suggestions.ts`, `color-vision.ts` | WCAG calculations, verified foreground repairs and vision simulation. |
| `src/lib/image-palette.ts` | Bounded image decoding and weighted dominant-color extraction. |
| `src/lib/playground-theme.ts`, `playground-storage.ts` | Semantic light/dark themes, version snapshots, contrast pairs and migration of the previous theme. |
| `src/lib/playground-export.ts` | Theme CSS, DTCG tokens and isolated custom/standalone HTML documents. |
| `src/lib/project-file.ts` | Full document backup serialization and strict restore validation. |
| `src/lib/persist.ts`, `storage.ts`, `studio-storage.ts` | Browser storage access and migration of existing data. |
| `src/data/` | Built-in generated and fixed-stop presets. |
| `src/styles/` | Base primitives, studio layout, shared workspaces and isolated preview themes. |

```mermaid
flowchart LR
  Views[Seven workspaces] --> Session[Studio session]
  Session --> History[Document history]
  Session --> Domain[Pure color and palette operations]
  History --> Persist[Storage adapters]
  Persist --> Local[Browser localStorage]
  History --> Backup[Workspace JSON]
  Image[Local image file] --> Extract[Decode and extract]
  Extract --> Views
  Backup --> Validate[Strict validation]
  Validate --> Session
```

The document contains studio state, scale settings and custom presets. It is the unit of history and backup. The session retains 60 content edits; rapid changes to the same control coalesce. Navigation and appearance settings update existing history entries so undo preserves those choices. New edits after undo discard the redo branch. Loading another palette or restoring a backup is reversible while the tab stays open.

## Connected workflows

- Palette → Playground opens the existing theme. Apply palette explicitly derives both 14-token themes; direct role edits affect only the active mode.
- Palette → Gradient turns up to eight colors into evenly spaced stops.
- Palette → Scale creates an eleven-step family per color and opens the generated preset.
- Scale → Palette opens the selected family's colors for further editing.
- Image → Palette opens extracted colors; the image itself is not persisted.
- Playground, Scale and Palette → Contrast preserve exact colors in the selected pair.
- Library → Palette opens a saved or imported palette; saving creates a named copy.

## Persistence and recovery

The existing storage keys remain in use:

- `color-studio.workbench.v1`: version 1 studio data, including the working palette, gradient, mixer, playground and library.
- `color-studio.settings`: scale settings and appearance.
- `color-studio.custom-presets`: imported and generated scale presets.

Readers accept older documents that lack new fields. They normalize valid colors, repair missing fields and bound palette, library and gradient sizes. Malformed JSON produces a visible notice. Empty custom registries are valid. Fixed-stop scales retain each stop's own hue.

Writes debounce for 280 ms and flush when the page hides or closes. Storage access and quota errors are caught. The header reports a failed save and offers retry; the in-memory document remains exportable. Separate browser keys cannot provide a transaction across all three writes. A full workspace backup is the portable recovery unit.

Backups carry a `color-studio-workspace` kind and version 2. Version 1 imports migrate the previous six-role theme into its matching light or dark mode and derive the other mode. Stored work keeps the existing version 1 key and outer shape. Restore checks every document section and rejects files that would silently discard data. The restore dialog previews the palette, library count and custom presets before replacing the current document. Palette imports add entries to the library instead. Palette links carry only a name and 2–12 colors; the fragment is consumed after opening so reload does not overwrite subsequent edits.

## Playground boundaries

The playground separates authored design from view settings. A design includes independent light and dark token maps, typeface, type scale, radius and density. Versions clone this design. Source, versions and design edits enter document history. Mode, device, template, simulation and comparison choices follow navigation across undo without replacing earlier designs.

Playground orchestrates a canvas, inspector, source editor and export dialog. The preview uses isolated CSS variables. The inspector binds visible elements to semantic roles; turning on inspection intercepts pointer and keyboard activation. Component samples retain local form and button state. Contrast checks always use the authored HEX, even during vision simulation.

Each canvas renders at its declared CSS width and scales the paper into the available space. ResizeObserver measures the unscaled layout; responsive templates use container queries. Comparison can show the other theme or a saved design. Typography and spacing are shared across both modes, while every color remains independent.

Custom HTML is parsed in an inert template. Active elements, event handlers, navigation attributes, SVG attribute animations and remote source attributes are removed from the rendered copy. The original HTML and CSS remain editable. An iframe with an empty sandbox and a restrictive CSP blocks scripts, forms, popups, network access and parent-document access. Inline styles and embedded raster images are supported. CSS is escaped before it enters a style element. The renderer has no allow-scripts or allow-same-origin capability.

CSS exports contain both themes and design variables. DTCG exports use typed color groups with normalized sRGB components and dimension/font-family tokens. Standalone HTML contains the current preview and its styles, with authored colors and current form values. Editor bindings and vision simulation are removed; JavaScript interactions are not included. Font stacks use fonts available on the receiving device.

## Color and resource limits

The document stores opaque sRGB HEX. OKLCH fitting reduces chroma while retaining lightness and hue. CSS Lab output adapts from D65 to the D50 white point. Mixing computes sRGB, OKLab or shortest-hue OKLCH numerically. CSS exports use the selected interpolation; browser gamut mapping may differ from the displayed HEX.

Contrast checks compare the final HEX pair using unrounded WCAG ratios. Repair searches both lightness directions and verifies the quantized result. Vision simulation uses the Machado severity 1.0 matrices in linear sRGB, plus grayscale; it is approximate.

Image extraction accepts PNG, JPEG, WebP and AVIF up to 20 MB, decodes locally and downsamples to at most 160 × 160 pixels for a bounded histogram. A 4-bit RGB histogram groups nearby colors, then perceptual distance selects representatives and assigns weights. Pixel sampling uses the original decoded image. Transparent pixels are skipped. Image bitmaps and object URLs are released when finished or replaced.

Palettes contain 2–12 colors, gradients 2–8 stops, and the library up to 200 palettes. Palette imports are limited to 250 KB; workspace backups to 2 MB. Custom HTML and CSS are each limited to 50,000 characters; themes support up to 12 saved versions. No external resources are embedded in exported SVG swatches.

## Toolchain and evidence

pnpm 12 is the only package manager. Vite+ owns development, formatting, type-aware linting, type checks and builds; the installed Vitest 5 runner handles tests and coverage. It is invoked directly through Node so the log wrapper does not resolve another global package manager on Windows. Generated code maps are excluded from formatting because the map publisher owns their output.

Domain tests cover color math, parsing, persistence, history and file formats. React tests exercise editing, imports, exports, restore, accessibility transfers and storage failure. Browser checks cover rendering, responsive layout, actual image decoding, downloads and pointer controls. Passing unit tests alone does not prove those browser behaviors.

## References

- [HTML iframe sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy)
- [DTCG 2025.10 format](https://www.designtokens.org/tr/2025.10/format/)
- [CSS Color 4 conversion algorithms and white points](https://www.w3.org/TR/css-color-4/)
- [Oklab color space](https://bottosson.github.io/posts/oklab/)
- [WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [Machado, Oliveira and Fernandes color vision model](https://doi.org/10.1109/TVCG.2009.113)
