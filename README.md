<div align="center">

# design-maison

**One look for a shelf of small self-hosted apps.**

Neutral black and white, two typefaces, a single coloured element per app, and the two round header buttons: language and light/dark.

[![CI](https://github.com/nathan71370/design-maison/actions/workflows/ci.yml/badge.svg)](https://github.com/nathan71370/design-maison/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-black)](LICENSE)
[![Buy me a coffee](https://img.shields.io/badge/buy%20me%20a%20coffee-support-black?logo=buymeacoffee&logoColor=white)](https://buymeacoffee.com/AzRoDoRzA)

</div>

![The specimen page: side menu, filters, rows with the tilted yellow tag, a form](docs/screenshots/specimen-light.png)

## What it does

- **One stylesheet**: tokens, reset, app shell (side menu that becomes a bottom tab bar under 760 px), fields, chips, buttons, side sheet, dialog, forms. An app imports it and writes only its own screens.
- **Light and dark**: follows the device until a choice is made, keeps the choice on the device, and is set before first paint so the page never flashes the wrong colour. The new colour grows as a circle from the button.
- **French and English**: same rule (device first, then the stored choice), with a button that shows the current language and switches to the other in one click.
- **Both buttons side by side**: `LangToggle` then `ThemeToggle`, in `.top-tools`, on every app.
- **Fonts included**: Bricolage Grotesque for titles, Figtree for text, self-hosted through Fontsource.
- **No framework needed** for the stylesheet and the stores; the two buttons are React components.

| Dark | Phone |
| --- | --- |
| ![The same page in dark](docs/screenshots/specimen-dark.png) | <img src="docs/screenshots/specimen-phone.png" width="260" alt="The same page on a phone, with the bottom tab bar" /> |

## Install

The package is installed from a tag archive of this repository:

```sh
npm install https://github.com/nathan71370/design-maison/archive/refs/tags/v0.1.0.tar.gz
```

## Use

Stylesheet first, then your own screens:

```css
/* src/index.css */
@import 'design-maison/index.css';   /* fonts + base; or 'design-maison/base.css' alone */

/* The one marked element of this app: … */
```

Theme and language before first paint, with the Vite plugin (it inlines a small script at the end of `<head>`):

```ts
// vite.config.ts
import { designMaison } from 'design-maison/vite';

export default defineConfig({ plugins: [react(), designMaison({ app: 'myapp' })] });
```

Without Vite, inline the result of `bootScript('myapp')` yourself, after the `theme-color` metas.

The stores and the two buttons:

```tsx
import { createLang, createTheme } from 'design-maison';
import { LangToggle, ThemeToggle, useLang } from 'design-maison/react';

const theme = createTheme('myapp'); // kept under "myapp-theme"
const lang = createLang('myapp');   // kept under "myapp-lang"

function Header() {
  const current = useLang(lang); // 'fr' | 'en'
  return (
    <header className="top">
      <h1>{current === 'fr' ? 'Étagères' : 'Shelves'}</h1>
      <div className="top-tools"><LangToggle lang={lang} /><ThemeToggle theme={theme} lang={current} /></div>
    </header>
  );
}
```

`lang.get()`, `lang.set('fr')` and `lang.subscribe(fn)` are there for your own dictionary code; `theme` has the same three.

## The rules

- **Colour**: pure neutrals, never tinted. The main button is ink on paper. **One coloured element per app**, `--score` (yellow), on what matters most. The rest of the colour comes from the content.
- **Type**: titles in Bricolage Grotesque 800, tight; text in Figtree 15 px; numbers in `tabular-nums`. The app name is written out in the title face (`.wordmark`), no logo.
- **Shapes**: 10 px radius for fields and buttons, 14 px for rows, 16 px for blocks, 999 px for pills, 38 px circles for header tools. Blocks are flat `--surface`; hovering a field turns its border to `--ink`. Empty or "to do" is a dashed border.
- **The touch**: the `--score` tag (`.sticker`) sits slightly askew, as if stuck on by hand. Once per screen element, nowhere else.
- **Motion**: short and useful, always off under `prefers-reduced-motion`.

## Development

```sh
npm install
npm test            # node --test
npm run build       # writes dist/, which is committed
cd demo && npm install && npm run dev   # the specimen page
```

To release: bump `version` in `package.json`, run `npm run build`, commit, then push a `vX.Y.Z` tag.

## Support

If this saves you some time, you can buy me a coffee:

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/AzRoDoRzA)

## License

[MIT](LICENSE), nathan71370 and design-maison contributors. The fonts are under the SIL Open Font License.
