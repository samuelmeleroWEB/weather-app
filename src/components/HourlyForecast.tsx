import { lazy, Suspense, useId } from 'react';
import { Droplet, TrendingUp } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { condition } from '../services/weatherService';
import { formatHour } from '../services/weatherTime';
import type { Hour } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';
const WeatherChart = lazy(() => import('./WeatherChart'));

export function HourlyForecast({ hours, now, zone }: { hours: Hour[]; now: boolean; zone: string }) {
  const { language, formatTemp, translate: t } = usePreferences();
  const title = useId();
  const data = hours.map(hour => ({ label: formatHour(hour.time, zone, language), temp: hour.temp }));
  return <>
    <ul className="hour-list" aria-label={t('hourly')} tabIndex={0}>
      {hours.map((hour, index) => {
        const current = now && index === 0;
        const state = condition(hour.code);
        return <li className={current ? 'current-hour' : ''} key={hour.time}>
          <span>{current ? t('now') : data[index].label}</span>
          <span role="img" aria-label={state ? t(state) : t('unavailable')}><WeatherIcon code={hour.code} daylight={hour.day} /></span>
          <strong>{hour.temp == null ? '—' : formatTemp(hour.temp).slice(0, -1)}</strong>
          <small aria-label={t('rainChance') + ' ' + (hour.rain == null ? t('unavailable') : hour.rain + '%')}><Droplet size={11} />{hour.rain == null ? '—' : hour.rain + '%'}</small>
        </li>;
      })}
    </ul>
    <section className="chart-section" aria-labelledby={title}>
      <h3 id={title}><TrendingUp size={16} />{t('temperatureTrend')}</h3>
      <Suspense fallback={<div className="chart sk-chart" aria-hidden="true"><i /><i /><i /><i /></div>}><WeatherChart data={data} /></Suspense>
    </section>
  </>;
}
