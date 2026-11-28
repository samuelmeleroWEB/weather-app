import { useCallback, useEffect, useRef, useState } from 'react';
import { WeatherDashboard } from './components/WeatherDashboard';
import { WeatherHeader } from './components/WeatherHeader';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext';
import { locateName, madrid, searchPlaces } from './services/weatherService';
import { isLimited } from './services/useWeather';
import type { Place, Reading, SavedPlace } from './types/weather';

const favoritesKey = 'weatherFavorites';
const historyKey = 'weatherHistoryFull';

function readSaved(key: string): SavedPlace[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(list) ? list.filter(item => item && typeof item.city === 'string') : [];
  } catch { return []; }
}

function persist(key: string, list: SavedPlace[]) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* Keep session state if storage is disabled. */ }
}

function samePlace(a: SavedPlace, b: SavedPlace) {
  return a.city.toLowerCase() === b.city.toLowerCase() &&
    (!a.country || !b.country || a.country === b.country) &&
    (!a.coord || !b.coord || (Math.abs(a.coord.lat - b.coord.lat) < 0.01 && Math.abs(a.coord.lon - b.coord.lon) < 0.01));
}

function asSaved(place: Place, reading?: Reading): SavedPlace {
  return { city: place.name, country: place.country, coord: { lat: place.lat, lon: place.lon }, temp: reading?.current.temp };
}

function WeatherApp() {
  const { language, translate: t } = usePreferences();
  const [place, setPlace] = useState(madrid);
  const [favorites, setFavorites] = useState(() => readSaved(favoritesKey));
  const [history, setHistory] = useState(() => readSaved(historyKey));
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState('');
  const [saveVisit, setSaveVisit] = useState(false);
  const selection = useRef<AbortController | null>(null);

  useEffect(() => { document.documentElement.lang = language; }, [language]);
  useEffect(() => () => selection.current?.abort(), []);

  const record = useCallback((reading: Reading) => {
    const entry = asSaved(place, reading);
    if (saveVisit && !locating) setHistory(previous => [entry, ...previous.filter(item => !samePlace(item, entry))].slice(0, 3));
    setFavorites(previous => previous.some(item => samePlace(item, entry) && item.temp !== entry.temp) ?
      previous.map(item => samePlace(item, entry) ? { ...item, temp: entry.temp } : item) : previous);
  }, [place, saveVisit, locating]);

  useEffect(() => { persist(favoritesKey, favorites); }, [favorites]);
  useEffect(() => { persist(historyKey, history); }, [history]);

  function beginSelection() {
    selection.current?.abort();
    const controller = new AbortController();
    selection.current = controller;
    setNotice('');
    setLocating(false);
    return controller;
  }

  function select(next: Place) {
    beginSelection();
    setSaveVisit(true);
    setPlace(next);
  }

  async function fromSaved(item: SavedPlace) {
    if (item.coord && Number.isFinite(item.coord.lat) && Number.isFinite(item.coord.lon)) {
      select({ name: item.city, country: item.country, ...item.coord });
      return;
    }
    const controller = beginSelection();
    try {
      const list = await searchPlaces([item.city, item.country].filter(Boolean).join(','), language, controller.signal);
      if (controller.signal.aborted) return;
      if (list.length) select(list[0]);
      else setNotice('noResults');
    } catch (error) {
      if (!controller.signal.aborted) setNotice(isLimited(error) ? 'limited' : 'connection');
    }
  }

  function locate() {
    const controller = beginSelection();
    if (!navigator.geolocation) { setNotice('locationUnavailable'); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      if (controller.signal.aborted) return;
      const point = { lat: coords.latitude, lon: coords.longitude };
      setSaveVisit(true);
      setPlace({ ...point, name: t('location') });
      try {
        const local = await locateName(point, language, controller.signal);
        if (!controller.signal.aborted && local.name) setPlace(local);
      } catch { /* Coordinates still provide weather and timezone. */ }
      if (!controller.signal.aborted) setLocating(false);
    }, error => {
      if (controller.signal.aborted) return;
      setLocating(false);
      setNotice(error.code === 1 ? 'locationDenied' : 'locationUnavailable');
    }, { timeout: 8000, maximumAge: 60000 });
  }

  return <>
    <WeatherHeader favorites={favorites} history={history} locating={locating} onPlace={select} onSaved={fromSaved} onLocate={locate}
      onRemove={(item, list) => (list === 'favorites' ? setFavorites : setHistory)(previous => previous.filter(saved => saved !== item))} />
    <main className="layout">
      {notice && <div className="notice" role="status">{t(notice)} <button className="retry" type="button" onClick={() => setNotice('')}>{t('close')}</button></div>}
      <WeatherDashboard key={place.lat + ':' + place.lon} place={place} favorite={favorites.some(item => samePlace(item, asSaved(place)))}
        onReading={record} toggle={reading => {
          const entry = asSaved(place, reading);
          setFavorites(previous => previous.some(item => samePlace(item, entry)) ?
            previous.filter(item => !samePlace(item, entry)) : [entry, ...previous]);
        }} />
      <footer><span>Weather Mood</span><div>
        <a href="https://open-meteo.com/en/docs">Open-Meteo</a>
        <a href="https://atmosphere.copernicus.eu/">CAMS</a>
        <a href="https://www.geonames.org/">GeoNames</a>
        <a href="https://www.bigdatacloud.com/geocoding-apis/free-reverse-geocode-to-city-api">BigDataCloud</a>
      </div></footer>
    </main>
  </>;
}

export default function App() {
  return <PreferencesProvider><WeatherApp /></PreferencesProvider>;
}
