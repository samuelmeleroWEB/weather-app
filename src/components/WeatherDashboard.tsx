import { CalendarDays, Clock3, CloudSun, LayoutGrid, Lightbulb, Star, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { dateKey, formatDate, formatHour } from '../services/weatherTime';
import { useWeather } from '../services/useWeather';
import type { Place, Reading } from '../types/weather';
import { AISummary } from './AISummary';
import { ActivityAdvice } from './ActivityAdvice';
import { DailyForecast } from './DailyForecast';
import { HourlyForecast } from './HourlyForecast';
import { WeatherDetails } from './WeatherDetails';
import { WeatherHero } from './WeatherHero';

const sk = (width: number | string, height: number) => <span className="sk" style={{ width, height }} />;
const repeat = (length: number, child: (index: number) => React.ReactNode) =>
  Array.from({ length }, (_, index) => child(index));

function State({ text, retry }: { text: string; retry?: () => void }) {
  const { translate: t } = usePreferences();
  return <div className="state" role={retry ? 'alert' : 'status'}><p>{t(text)}</p>
    {retry && <button className="retry" type="button" onClick={retry}>{t('retry')}</button>}</div>;
}

export function WeatherDashboard({ place, favorite, toggle, onReading }: {
  place: Place; favorite: boolean; toggle: (reading: Reading) => void; onReading: (reading: Reading) => void;
}) {
  const { language, translate: t } = usePreferences();
  const [selected, setSelected] = useState('');
  const { current, forecast, air } = useWeather(place, onReading);
  const reading = current.query.state === 'ready' ? current.query.value : undefined;
  const zone = reading?.zone ?? (forecast.query.state === 'ready' ? forecast.query.value.zone : 'UTC');
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  useEffect(() => {
    const tick = window.setInterval(() => setNow(Math.floor(Date.now() / 1000)), 15000);
    return () => clearInterval(tick);
  }, []);
  const today = dateKey(now, zone);
  const all = forecast.query.state === 'ready' ? forecast.query.value : undefined;
  const todayData = all?.days.find(day => dateKey(day.time, zone) === today);
  const picked = all?.days.find(day => dateKey(day.time, zone) === selected) ?? todayData;
  const future = picked != null && dateKey(picked.time, zone) !== today;
  const futureHours = future ? all?.hours.filter(hour => dateKey(hour.time, zone) === selected) : undefined;
  const representative = futureHours?.find(hour => formatHour(hour.time, zone, language) === '12:00') ?? futureHours?.[0];
  const details = future ? representative : reading?.current;
  const nextHours = all?.hours.filter(hour => hour.time > now).slice(0, reading ? 23 : 24) ?? [];
  const hours = future ? futureHours ?? [] : reading && nextHours.length ? [reading.current, ...nextHours] : nextHours;
  const rain = picked?.rain ?? null;
  const loading = current.query.state === 'loading';
  const forecastLoading = forecast.query.state === 'loading';
  const errorText = (limited: boolean) => limited ? 'limited' : 'connection';
  const dayLabel = future && picked ? formatDate(picked.time, zone, language, { weekday: 'long', day: 'numeric', month: 'long' }) : t('today');
  const detailLabel = future && representative ? dayLabel + ' · ' + formatHour(representative.time, zone, language) : dayLabel;
  const airValue = air.query.state === 'ready' ? (future ? air.query.value.hours.find(hour => hour.time === representative?.time)?.value : air.query.value.current) ?? null : null;
  const airNote = air.query.state === 'loading' ? sk('100%', 8) :
    air.query.state === 'error' ? <State text={errorText(air.query.limited)} retry={air.retry} /> : undefined;
  return <>
    {(loading || forecastLoading) && <p className="sr-only" role="status">{t('loading')}</p>}
    <div className="dashboard-grid">
      {reading ? <WeatherHero place={place} reading={reading} localTime={now} daily={todayData} favorite={favorite} toggle={() => toggle(reading)} /> :
        <section className="panel hero placeholder" aria-busy={loading}>
          {loading ? <div aria-hidden="true"><div className="hero-top"><div className="eyebrow"><CloudSun size={16} />{sk(88, 13)}</div><div className="hero-star"><Star size={21} /></div></div>
            <div className="hero-art sk-orbit"><div className="orbit outer" /><div className="orbit inner" /><div className="orbit core" /></div>
            <div className="hero-place">{sk('37%', 49)}<p>{sk('65%', 16)}</p></div>
            <div className="hero-temp">{sk('42%', 85)}</div><div className="hero-condition">{sk(115, 18)}</div>
            <div className="hero-facts">{repeat(3, index => <span key={index}>{sk(55, 15)}</span>)}</div></div> :
            <><div className="hero-top"><div className="eyebrow"><CloudSun size={16} />{t('currentWeather')}</div></div>
              <div className="hero-place"><h1>{place.name}</h1></div><State text={current.query.state === 'error' ? errorText(current.query.limited) : 'unavailable'} retry={current.retry} /></>}
        </section>}
      <section className="panel weekly" aria-busy={forecastLoading}>
        <div className="panel-heading"><h2><CalendarDays size={19} />{t('daily')}</h2><span>{t('rainChance')}</span></div>
        {forecastLoading ? <div className="week-list" aria-hidden="true">{repeat(7, index => <div className="week-row" key={index}>
          {sk(34, 14)}{sk(20, 20)}<span className="week-condition">{sk('80%', 10)}</span>{sk(22, 11)}{sk(20, 12)}{sk('100%', 5)}{sk(20, 12)}</div>)}</div> :
          forecast.query.state === 'error' ? <State text={errorText(forecast.query.limited)} retry={forecast.retry} /> :
          all?.days.length ? <DailyForecast days={all.days} today={today} selected={future ? selected : today} zone={zone} onSelect={setSelected} /> : <State text="emptyForecast" />}
      </section>
      <section className="panel hourly" aria-busy={forecastLoading}>
        <div className="panel-heading"><h2><Clock3 size={19} />{t('hourly')}</h2><span>{dayLabel}</span></div>
        {forecastLoading ? <div aria-hidden="true"><ul className="hour-list skeleton-hours">
          {repeat(24, index => <li key={index}>{sk(30, 12)}{sk(24, 24)}{sk(28, 19)}{sk(22, 11)}</li>)}</ul>
          <div className="chart-section"><h3><TrendingUp size={16} />{sk(140, 14)}</h3><div className="chart sk-chart">{repeat(4, index => <i key={index} />)}</div></div></div> :
          forecast.query.state === 'error' ? <State text={errorText(forecast.query.limited)} retry={forecast.retry} /> :
          hours.length ? <HourlyForecast key={future ? selected : today} hours={hours} now={!future && !!reading} zone={zone} /> : <State text="emptyForecast" />}
      </section>
    </div>
    <section className="detail-section" aria-busy={loading || forecastLoading}>
      <div className="section-heading"><h2><LayoutGrid size={19} />{t('details')}</h2><span>{detailLabel}</span></div>
      {loading ? <div className="metrics" aria-hidden="true">{repeat(8, index => <div className="panel metric" key={index}>
        <h3>{sk(18, 18)}{sk('55%', 13)}</h3><div className="metric-value">{sk('56%', 32)}</div><div className="metric-visual">{sk('100%', 7)}</div></div>)}</div> :
        <WeatherDetails reading={details} daily={picked} zone={zone} air={airValue} airNote={airNote} />}
    </section>
    <section className="panel advice" aria-busy={loading}>
      <div className="panel-heading"><h2><Lightbulb size={19} />{t('aiSummaryTitle')}</h2><span>{dayLabel}</span></div>
      {loading ? <div aria-hidden="true"><div className="summary">{sk('78%', 16)}</div><div className="activity-list">
        {repeat(3, index => <div className="activity" key={index}>{sk(19, 19)}<div>{sk(82, 14)}<br />{sk(56, 12)}</div></div>)}</div></div> :
        details ? <><AISummary reading={details} rain={rain} /><ActivityAdvice reading={details} rain={rain} /></> : <State text="unavailable" />}
    </section>
  </>;
}
