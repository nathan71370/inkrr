// A made-up app ("Pantry") showing every piece of the base. Also the source of the README screenshots.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createLang, createTheme } from '@azrodorza/inkrr';
import { DateField, HomeLink, LangToggle, Select, ThemeToggle, useLang } from '@azrodorza/inkrr/react';
import '@azrodorza/inkrr/index.css';
import './demo.css';

const theme = createTheme('pantry');
const lang = createLang('pantry');

const TEXT = {
  en: {
    nav: ['Shelves', 'Shopping', 'Recipes'], title: 'Shelves', search: 'Search the pantry', all: 'Everything', low: 'Running low', spices: 'Spices', jars: 'Jars',
    count: '5 items', add: 'Add an item', cancel: 'Cancel', empty: 'Nothing on this shelf yet', sheet: 'New item', name: 'Name', shelf: 'Shelf', qty: 'Quantity', opened: 'Opened on', note: 'Note',
    week: 'Week', month: 'Month', year: 'Year', rating: 'Rating', saved: 'Saved to the pantry',
    items: [['Smoked paprika', 'Spices · opened in March'], ['Chickpeas', 'Jars · 3 left'], ['Basmati rice', 'Dry goods · 2 kg'], ['Olive oil', 'Bottles · half full'], ['Oat flakes', 'Dry goods · 1 left']],
  },
  fr: {
    nav: ['Étagères', 'Courses', 'Recettes'], title: 'Étagères', search: 'Chercher dans le garde-manger', all: 'Tout', low: 'Bientôt vide', spices: 'Épices', jars: 'Bocaux',
    count: '5 produits', add: 'Ajouter un produit', cancel: 'Annuler', empty: 'Rien sur cette étagère pour l’instant', sheet: 'Nouveau produit', name: 'Nom', shelf: 'Étagère', qty: 'Quantité', opened: 'Ouvert le', note: 'Note',
    week: 'Semaine', month: 'Mois', year: 'Année', rating: 'Note', saved: 'Rangé dans le garde-manger',
    items: [['Paprika fumé', 'Épices · ouvert en mars'], ['Pois chiches', 'Bocaux · il en reste 3'], ['Riz basmati', 'Épicerie · 2 kg'], ['Huile d’olive', 'Bouteilles · à moitié'], ['Flocons d’avoine', 'Épicerie · il en reste 1']],
  },
};
const SCORES = ['9', '7.5', '8', '6', '8.5'];
const ICONS = ['M4 5h14M4 10.5h14M4 16h14', 'M4 5h2l2 9h8l2-6H7.5M9 17.5v.1M15 17.5v.1', 'M6 3v6a3 3 0 0 0 6 0V3M9 12v6M15 3v15'];

function App() {
  const l = useLang(lang);
  const t = TEXT[l];
  const [seg, setSeg] = useState(1);
  const [chip, setChip] = useState(0);
  const [opened, setOpened] = useState('2026-03-14');
  const [shelf, setShelf] = useState('s');
  return (
    <div className="shell">
      <nav className="nav" aria-label="Main">
        <span className="wordmark">Pantry</span>
        <ul>
          {t.nav.map((label, i) => (
            <li key={label}>
              <a href="#" aria-current={i === 0 ? 'page' : undefined}>
                <svg viewBox="0 0 21 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[i]} /></svg>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <main className="main">
        <header className="top">
          <h1>{t.title}</h1>
          <span className="pill">{t.count}</span>
          <div className="top-tools"><HomeLink href="#" lang={l} /><LangToggle lang={lang} /><ThemeToggle theme={theme} lang={l} /></div>
        </header>
        <div className="demo-cols">
          <div className="page">
            <div className="filters">
              <div className="filters-row"><input className="search" type="search" placeholder={t.search} aria-label={t.search} /></div>
              <div className="chips">
                {[t.all, t.low, t.spices, t.jars].map((c, i) => <button key={c} type="button" className="chip" aria-pressed={chip === i} onClick={() => setChip(i)}>{c}{i === 1 && <b>2</b>}</button>)}
              </div>
            </div>
            <ul className="demo-list">
              {t.items.map(([name, meta], i) => (
                <li key={name} className="surface-block demo-row">
                  <div><strong>{name}</strong><p className="muted">{meta}</p></div>
                  <span className="sticker">{SCORES[i]}</span>
                </li>
              ))}
              <li className="demo-dashed muted">{t.empty}</li>
            </ul>
          </div>
          <form className="surface-block form demo-form" onSubmit={(e) => e.preventDefault()}>
            <h3>{t.sheet}</h3>
            <label><span>{t.name}</span><input className="field" defaultValue={t.items[0]![0]} /></label>
            <div className="form-row">
              <label><span>{t.shelf}</span><Select value={shelf} onChange={setShelf} options={[{ value: 's', label: t.spices }, { value: 'j', label: t.jars }, { value: 'f', label: t.low, disabled: true }]} /></label>
              <label><span>{t.qty}</span><input className="field" defaultValue="1" inputMode="numeric" /></label>
            </div>
            <label><span>{t.opened}</span><DateField value={opened} onChange={setOpened} lang={l} /></label>
            <fieldset>
              <legend>{t.rating}</legend>
              <div className="rating">
                <div className="rating-track">{Array.from({ length: 10 }, (_, i) => <span key={i} className="rating-step" data-fill={i < 7 ? 'full' : i === 7 ? 'half' : undefined} />)}</div>
                <span className="rating-value">7.5<small>/10</small></span>
              </div>
            </fieldset>
            <div className="seg">{[t.week, t.month, t.year].map((s, i) => <button key={s} type="button" aria-pressed={seg === i} onClick={() => setSeg(i)}>{s}</button>)}</div>
            <label><span>{t.note}</span><textarea className="textarea" /></label>
            <div className="form-actions"><button type="button" className="btn btn-quiet">{t.cancel}</button><button className="btn">{t.add}</button></div>
          </form>
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
