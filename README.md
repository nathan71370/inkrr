<div align="center">

# Inkrr

**One look for a shelf of small self-hosted apps.**

Neutral black and white, two typefaces, a single coloured element per app, and the two round header buttons: language and light/dark.

[![CI](https://github.com/nathan71370/inkrr/actions/workflows/ci.yml/badge.svg)](https://github.com/nathan71370/inkrr/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-black)](LICENSE)

<a href="https://buymeacoffee.com/AzRoDoRzA"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="40"></a>

</div>

![The specimen page: side menu, filters, rows with the tilted yellow tag, a form](docs/screenshots/specimen-light.png)

## What it does

- **One stylesheet**: tokens, reset, app shell (side menu that becomes a bottom tab bar under 760 px), fields, chips, buttons, side sheet, dialog, forms. An app imports it and writes only its own screens.
- **Light and dark**: follows the device until a choice is made, keeps the choice on the device, and is set before first paint so the page never flashes the wrong colour. The new colour grows as a circle from the button.
- **French and English**: same rule (device first, then the stored choice), with a button that shows the current language and switches to the other in one click.
- **Both buttons side by side**: `LangToggle` then `ThemeToggle`, in `.top-tools`, on every app.
- **A way home**: `HomeLink`, a round house before the two buttons, for apps that live behind a common start page. It takes the address; leave it out and there is no button.
- **A date field**: `DateField` shows and takes dates day first (dd/mm/yyyy) whatever the browser's own locale says, with a calendar in the theme that comes up from the bottom on a phone. Same value as `<input type="date">`, an ISO date.
- **A drop-down list**: `Select` replaces `<select>`. The closed field looks the same; the open list is drawn in the theme instead of by the browser, and comes up from the bottom on a phone.
- **Fonts included**: Bricolage Grotesque for titles, Figtree for text, self-hosted through Fontsource.
- **No framework needed** for the stylesheet and the stores; the two buttons, the date field and the drop-down list are React components, each with a plain `bind…` twin.

| Dark | Phone |
| --- | --- |
| ![The same page in dark](docs/screenshots/specimen-dark.png) | <img src="docs/screenshots/specimen-phone.png" width="260" alt="The same page on a phone, with the bottom tab bar" /> |

## Install

The package is on npm as `@azrodorza/inkrr`:

```sh
npm install @azrodorza/inkrr
```

## Use

Stylesheet first, then your own screens:

```css
/* src/index.css */
@import '@azrodorza/inkrr/index.css';   /* fonts + base; or 'inkrr/base.css' alone */

/* The one marked element of this app: … */
```

Theme and language before first paint, with the Vite plugin (it inlines a small script at the end of `<head>`):

```ts
// vite.config.ts
import { inkrr } from '@azrodorza/inkrr/vite';

export default defineConfig({ plugins: [react(), inkrr({ app: 'myapp' })] });
```

Without Vite, inline the result of `bootScript('myapp')` yourself, after the `theme-color` metas.

The stores and the two buttons:

```tsx
import { createLang, createTheme } from '@azrodorza/inkrr';
import { LangToggle, ThemeToggle, useLang } from '@azrodorza/inkrr/react';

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

An app reached from a start page can put `<HomeLink href="https://start.example.com" lang={current} />` first in `.top-tools`.

`lang.get()`, `lang.set('fr')` and `lang.subscribe(fn)` are there for your own dictionary code; `theme` has the same three.

### Date field

In place of `<input type="date">`, whose format follows the browser and not the page:

```tsx
import { DateField } from '@azrodorza/inkrr/react';

<label><span>Bought on</span><DateField value={day} onChange={setDay} lang={current} /></label>
```

`value` is an ISO date (`2026-12-13`) or `''`, as with the native field. `min` and `max` are ISO dates too, `required` removes "Clear" from the calendar, and `name` (with `defaultValue` instead of `value`) posts the ISO date from a plain form. Typing sets the slashes by itself; a click on the month's name goes to the months, then the years. Arrow keys move in the calendar, Enter picks, Escape closes.

### Drop-down list

In place of `<select>`, whose open list is drawn by the browser and ignores the theme:

```tsx
import { Select } from '@azrodorza/inkrr/react';

<label><span>Shelf</span><Select value={shelf} onChange={setShelf} options={[{ value: 's', label: 'Spices' }, { value: 'j', label: 'Jars' }]} /></label>
```

`value` is the `value` of one of the options, as with the native field; an option can be `disabled`, and consecutive options with the same `group` get that heading above them (as `<optgroup>` does). `placeholder` shows while nothing is chosen, and `name` (with `defaultValue` instead of `value`) posts the value from a plain form. Arrow keys move in the list, Home and End jump, Enter or Space picks, Escape closes, and typing the first letters goes to the option. For two to four short choices, the segmented control (`.seg`) is still the better pick.

## Without a bundler

For server-rendered pages with no build step, the package ships a ready-made stylesheet (fonts next to it) and the plain ES module. Serve `node_modules/inkrr/standalone` and `node_modules/inkrr/dist` as static folders, then:

```html
<script>/* the output of bootScript('myapp', { lang: false }), inlined by the server */</script>
<link rel="stylesheet" href="/inkrr/standalone/inkrr.css">
<button class="theme-toggle" id="theme" type="button"></button>
<script type="module">
  import { createTheme, bindThemeToggle } from '/inkrr/dist/index.js';
  bindThemeToggle(createTheme('myapp'), document.getElementById('theme'));
</script>
```

`bindLangToggle(createLang('myapp'), button)` does the same for a `<button class="lang-toggle">`, `bindHomeLink(link, { lang })` fills an `<a class="home-link" href="…">`, and `bindDateField(span, { value, lang, name, onChange })` turns an empty `<span>` into the date field (it returns `update` and `destroy`). `bindSelect(span, { options, value, name, onChange })` does the same for the drop-down list.

## The rules

- **Colour**: pure neutrals, never tinted. The main button is ink on paper. **One coloured element per app**, `--score` (yellow), on what matters most. The rest of the colour comes from the content.
- **Type**: titles in Bricolage Grotesque 800, tight; text in Figtree 15 px; numbers in `tabular-nums`. The app name is written out in the title face (`.wordmark`), no logo.
- **Shapes**: 10 px radius for fields and buttons, 14 px for rows, 16 px for blocks, 999 px for pills, 38 px circles for header tools. Blocks are flat `--surface` (class `.surface-block`, named `.block` before 0.3.0, which collided with the `block` display utility of Tailwind); hovering a field turns its border to `--ink`. Empty or "to do" is a dashed border.
- **The touch**: the `--score` tag (`.sticker`) sits slightly askew, as if stuck on by hand. Nowhere else.
- **Motion**: short and useful, always off under `prefers-reduced-motion`.

## Development

```sh
npm install
npm test            # node --test
npm run build       # writes dist/ and standalone/, which are committed
cd demo && npm install && npm run dev   # the specimen page
```

To release: bump `version` in `package.json`, run `npm run build`, commit, then push a `vX.Y.Z` tag.

## Support

Inkrr is free and stays that way. If it is useful to you, you can buy me a coffee.

<a href="https://buymeacoffee.com/AzRoDoRzA"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="48"></a>

## License

[MIT](LICENSE), nathan71370 and Inkrr contributors. The fonts are under the SIL Open Font License.
