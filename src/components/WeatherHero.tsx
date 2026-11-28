import { CloudSun, MapPin, Star } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { condition } from '../services/weatherService';
import { formatDate, formatHour } from '../services/weatherTime';
import type { Day, Place, Reading } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

export function WeatherHero({ place, reading, localTime, daily, favorite, toggle }: {
  place: Place; reading: Reading; localTime: number; daily?: Day; favorite: boolean; toggle: () => void;
}) {
  const { language, formatTemp, translate: t } = usePreferences();
  const { current, zone } = reading;
  const state = condition(current.code);
  const temp = (value: number | null | undefined) => value == null ? '—' : formatTemp(value);
  const country = place.country && new Intl.DisplayNames([language], { type: 'region' }).of(place.country);
  return <section className={'panel hero ' + (current.day ? '' : 'night ') + (state?.toLowerCase() ?? '')} aria-labelledby="city-title">
    <div className="hero-art"><div className="orbit outer" /><div className="orbit inner" /><div className="orbit core" /><div className="hero-icon"><WeatherIcon code={current.code} daylight={current.day} size={110} /></div></div>
    <div className="hero-top">
      <div className="eyebrow"><CloudSun size={16} />{t('currentWeather')}</div>
      <button className="hero-star" type="button" onClick={toggle} aria-pressed={favorite}
        aria-label={t(favorite ? 'removeFavorite' : 'addToFavorites')} title={t(favorite ? 'removeFavorite' : 'addToFavorites')}><Star size={21} fill={favorite ? 'currentColor' : 'none'} /></button>
    </div>
    <div className="hero-place"><h1 id="city-title">{place.name}</h1>
      <p><MapPin size={15} aria-hidden="true" />{[country, formatDate(localTime, zone, language, { weekday: 'long', day: 'numeric', month: 'long' }), formatHour(localTime, zone, language)].filter(Boolean).join(' · ')}</p>
    </div>
    <div className="hero-temp">{temp(current.temp)}</div>
    <div className="hero-condition">{state ? t(state) : t('unavailable')}</div>
    <div className="hero-facts"><span>{t('max')} <strong>{temp(daily?.max)}</strong></span><span>{t('min')} <strong>{temp(daily?.min)}</strong></span><span>{t('feelsLike')} <strong>{temp(current.feels)}</strong></span></div>
  </section>;
}
