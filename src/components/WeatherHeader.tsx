import { useEffect, useId, useRef, useState } from 'react';
import { History, LocateFixed, Search, Star, X, Wind } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { isLimited } from '../services/useWeather';
import { searchPlaces } from '../services/weatherService';
import type { Place, SavedPlace } from '../types/weather';

type Props = {
  favorites: SavedPlace[]; history: SavedPlace[]; locating: boolean;
  onPlace: (place: Place) => void; onSaved: (place: SavedPlace) => void;
  onLocate: () => void; onRemove: (place: SavedPlace, list: 'favorites' | 'recent') => void;
};

export function WeatherHeader({ favorites, history, locating, onPlace, onSaved, onLocate, onRemove }: Props) {
  const { language, setLanguage, translate: t, formatTemp } = usePreferences();
  const [input, setInput] = useState('');
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const [retry, setRetry] = useState(0);
  const [menu, setMenu] = useState<'favorites' | 'recent' | null>(null);
  const [response, setResponse] = useState<{ key: string; places: Place[]; error?: string }>();
  const form = useRef<HTMLFormElement>(null);
  const listId = useId();
  const term = input.trim();
  const queryKey = JSON.stringify([term, language, retry]);
  const result = open && response?.key === queryKey ? response : undefined;
  const places = result?.places ?? [];
  const expanded = open && term.length >= 2;

  useEffect(() => {
    if (!expanded) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchPlaces(term, language, controller.signal).then(
        places => { if (!controller.signal.aborted) setResponse({ key: queryKey, places }); },
        error => { if (!controller.signal.aborted) setResponse({ key: queryKey, places: [], error: isLimited(error) ? 'limited' : 'connection' }); },
      );
    }, 400);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [expanded, term, language, queryKey]);

  function choose(place: Place) {
    onPlace(place);
    setInput('');
    setOpen(false);
    setActive(-1);
  }

  function submitSearch() {
    setOpen(true);
    if (places.length) choose(places[active] ?? places[0]);
    else if (result?.error) setRetry(value => value + 1);
  }

  const saved = menu === 'favorites' ? favorites : history;
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand"><div className="brand-mark"><Wind size={22} /></div><span>Weather Mood<small>{t('brandLine')}</small></span></div>
        <form ref={form} className="search" role="search" onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }} onSubmit={event => {
          event.preventDefault();
          submitSearch();
        }}>
          <Search size={18} aria-hidden="true" />
          <input value={input} placeholder={t('search')} aria-label={t('search')} role="combobox"
            aria-autocomplete="list" aria-expanded={expanded} aria-controls={expanded ? listId : undefined}
            aria-activedescendant={expanded && places[active] ? listId + '-' + active : undefined}
            onFocus={() => { setOpen(true); setMenu(null); }} onChange={event => {
              setInput(event.target.value); setOpen(true); setActive(-1);
            }} onKeyDown={event => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submitSearch();
              }
              if (event.key === 'Escape') { setOpen(false); setActive(-1); }
              if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && places.length) {
                event.preventDefault();
                setActive(value => event.key === 'ArrowDown' ? (value + 1) % places.length :
                  (value <= 0 ? places.length - 1 : value - 1));
              }
            }} />
          {input && <button type="button" aria-label={t('clear')} className="clear" onClick={() => {
            setInput(''); setActive(-1); form.current?.querySelector('input')?.focus();
          }}><X size={17} /></button>}
          {expanded && <div className="popover suggestions">
            <ul id={listId} role="listbox" aria-label={t('search')}>
              {places.map((item, index) => <li key={item.lat + ':' + item.lon} id={listId + '-' + index}
                role="option" aria-selected={index === active} onMouseDown={event => event.preventDefault()}
                onClick={() => choose(item)}><strong>{item.name}</strong><small>{[item.region, item.country].filter(Boolean).join(' · ')}</small></li>)}
            </ul>
            {!places.length && <div className="popover-message" role="status">
              {t(!result ? 'searching' : result.error || 'noResults')}
              {result?.error && <button className="retry" type="submit">{t('retry')}</button>}
            </div>}
          </div>}
        </form>
        <nav className="controls" aria-label={t('navigation')} onKeyDown={event => {
          if (event.key === 'Escape' && menu) {
            event.currentTarget.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
            setMenu(null);
          }
        }}>
          <button className="control locate" type="button" disabled={locating} onClick={() => { setMenu(null); onLocate(); }}
            aria-label={t(locating ? 'locating' : 'location')} title={t('location')}><LocateFixed size={18} /><span>{t(locating ? 'locating' : 'location')}</span></button>
          <div className="saved-controls" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setMenu(null); }}>
            <button className="control icon-button" type="button" title={t('favorites')} aria-label={t('favorites')} aria-expanded={menu === 'favorites'} onClick={() => setMenu(menu === 'favorites' ? null : 'favorites')}><Star size={18} /></button>
            <button className="control icon-button" type="button" title={t('recent')} aria-label={t('recent')} aria-expanded={menu === 'recent'} onClick={() => setMenu(menu === 'recent' ? null : 'recent')}><History size={18} /></button>
            {menu && <div className="popover saved">
              <h2>{t(menu)}</h2>
              {!saved.length && <p>{t(menu === 'favorites' ? 'noFavorites' : 'noHistory')}</p>}
              {saved.map((item, index) => <div className="saved-row" key={item.city + index}>
                <button className="saved-place" type="button" onClick={() => { onSaved(item); setMenu(null); setInput(''); }}>{item.city}
                  {item.temp != null && <small>{formatTemp(item.temp)}</small>}</button>
                <button type="button" className="clear" aria-label={t(menu === 'favorites' ? 'removeFavorite' : 'removeHistory') + ' ' + item.city} onClick={() => onRemove(item, menu)}><X size={16} /></button>
              </div>)}
            </div>}
          </div>
          <div className="language" aria-label={t('language')}>
            {(['es', 'en'] as const).map(lang => <button key={lang} type="button" lang={lang} aria-label={lang === 'es' ? 'Español' : 'English'}
              aria-pressed={language === lang} onClick={() => setLanguage(lang)}>{lang.toUpperCase()}</button>)}
          </div>
        </nav>
      </div>
    </header>
  );
}
