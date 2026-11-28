import { usePreferences } from '../context/PreferencesContext';
import { condition } from '../services/weatherService';
import { dateKey, formatDate } from '../services/weatherTime';
import type { Day } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

export function DailyForecast({ days, today, selected, zone, onSelect }: {
  days: Day[]; today: string; selected: string; zone: string; onSelect: (day: string) => void;
}) {
  const { translate: t, language, formatTemp } = usePreferences();
  const temperatures = days.flatMap(day => [day.min, day.max]).filter(value => value != null);
  const min = Math.min(...temperatures);
  const span = Math.max(...temperatures) - min || 1;
  return <div className="week-list">
    {days.map(day => {
      const key = dateKey(day.time, zone);
      const name = key === today ? t('today') : formatDate(day.time, zone, language, { weekday: 'short' });
      const state = condition(day.code);
      return <button type="button" key={day.time} className="week-row" aria-pressed={key === selected}
        onClick={() => onSelect(key)} aria-label={[name, state ? t(state) : t('unavailable'), day.rain == null ? '—' : day.rain + '%',
          t('min') + ' ' + (day.min == null ? '—' : formatTemp(day.min)), t('max') + ' ' + (day.max == null ? '—' : formatTemp(day.max))].join(', ')}>
        <strong className="week-day">{name}</strong><WeatherIcon code={day.code} size={21} />
        <span className="week-condition">{state ? t(state) : '—'}</span>
        <span className="rain-number">{day.rain == null ? '—' : day.rain + '%'}</span>
        <span className="low">{day.min == null ? '—' : formatTemp(day.min).slice(0, -1)}</span>
        <span className="thermal">{day.min != null && day.max != null && <i style={{ left: (day.min - min) / span * 100 + '%', width: (day.max - day.min) / span * 100 + '%' }} />}</span>
        <strong className="high">{day.max == null ? '—' : formatTemp(day.max).slice(0, -1)}</strong>
      </button>;
    })}
  </div>;
}
