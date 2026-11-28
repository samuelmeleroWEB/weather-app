import { Compass, Droplets, Eye, Gauge, Navigation, Sun, Sunrise, Thermometer, Wind, type LucideIcon } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { formatHour } from '../services/weatherTime';
import type { Current, Day } from '../types/weather';
import type { ReactNode } from 'react';

export function Metric({ icon: Icon, title, value, children }: { icon: LucideIcon; title: string; value: ReactNode; children?: ReactNode }) {
  return <article className="panel metric"><h3><Icon size={17} />{title}</h3><div className="metric-value">{value}</div><div className="metric-visual">{children}</div></article>;
}

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const scale = (value: number | null | undefined, max: number, kind = '') => <div aria-hidden="true" className={'scale ' + kind}>
  {value != null && <i style={{ left: clamp(value / max) * 100 + '%' }} />}</div>;

export function WeatherDetails({ reading, daily, air, zone, airNote }: {
  reading?: Current; daily?: Day; air: number | null; zone: string; airNote?: ReactNode;
}) {
  const { language, translate: t, formatTemp } = usePreferences();
  const r = reading;
  const missing = <small>{t('unavailable')}</small>;
  const value = (num: number | null | undefined, unit: string, digits = 0) => num == null ? missing :
    <>{new Intl.NumberFormat(language, { maximumFractionDigits: digits }).format(num)} <small>{unit}</small></>;
  const bearing = r?.direction;
  const directions = language === 'es' ? ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'] : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const progress = daily?.rise != null && daily.set != null && r && r.time >= daily.rise && r.time <= daily.set ?
    (r.time - daily.rise) / (daily.set - daily.rise) : undefined;
  const solar = (time?: number | null) => time == null ? '—' : formatHour(time, zone, language);
  const vis = r?.visibility == null ? null : r.visibility / 1000;
  const aqiKey = air == null ? '' : air <= 50 ? 'aqiGood' : air <= 100 ? 'aqiModerate' :
    air <= 150 ? 'aqiSensitive' : air <= 200 ? 'aqiUnhealthy' : air <= 300 ? 'aqiVeryUnhealthy' : 'aqiHazardous';
  return <div className="metrics">
    <Metric icon={Droplets} title={t('humidity')} value={value(r?.humidity, '%')}>{scale(r?.humidity, 100)}<div className="scale-label"><span>0%</span><span>100%</span></div></Metric>
    <Metric icon={Wind} title={t('wind')} value={value(r?.wind, 'km/h')}>
      <div className="wind-visual"><div className="compass" aria-hidden="true"><Compass size={47} strokeWidth={1} />
        {bearing != null && <Navigation className="needle" size={20} fill="currentColor" style={{ transform: 'rotate(' + (bearing - 45) + 'deg)' }} />}</div>
        <span>{bearing == null ? '—' : directions[Math.round(bearing / 45) % 8] + ' · ' + Math.round(bearing) + '°'}</span></div>
    </Metric>
    <Metric icon={Thermometer} title={t('feelsLike')} value={r?.feels == null ? missing : formatTemp(r.feels)}>
      {scale(r?.feels == null ? null : r.feels + 20, 65, 'heat')}<div className="scale-label"><span>{t('cold')}</span><span>{t('hot')}</span></div>
    </Metric>
    <Metric icon={Gauge} title={t('pressure')} value={value(r?.pressure, 'hPa')}>
      <svg className="pressure" viewBox="0 0 110 32" aria-hidden="true"><path d="M 30 30 A 25 25 0 0 1 80 30" pathLength="100" />
        {r?.pressure != null && <path className="gauge-value" d="M 30 30 A 25 25 0 0 1 80 30" pathLength="100" strokeDasharray={clamp((r.pressure - 700) / 370) * 100 + ' 100'} />}</svg>
      <div className="scale-label"><span>700</span><span>1070</span></div>
    </Metric>
    <Metric icon={Eye} title={t('visibility')} value={value(vis, 'km', 1)}>{scale(vis, 50)}<div className="scale-label"><span>0 km</span><span>50+ km</span></div></Metric>
    <Metric icon={Sun} title={t('uv')} value={value(r?.uv, '', 1)}>{scale(r?.uv, 11, 'uv')}<div className="scale-label"><span>0</span><span>11+</span></div></Metric>
    <Metric icon={Wind} title={t('airQuality')} value={value(air, 'US AQI')}>
      {airNote ?? <>{scale(air, 500, 'aqi')}<div className="scale-label"><span>{aqiKey ? t(aqiKey) : '—'}</span><span>500+</span></div></>}
    </Metric>
    <Metric icon={Sunrise} title={t('solar')} value={<>{solar(daily?.rise)} <small> / </small> {solar(daily?.set)}</>}>
      <svg className="solar" viewBox="0 0 140 35" aria-hidden="true"><path d="M 9 30 Q 70 -22 131 30" /><path d="M 9 30 H 131" />
        {progress != null && <circle cx={9 + 122 * progress} cy={30 - 104 * progress * (1 - progress)} r="4" />}</svg>
      <div className="scale-label"><span>{t('sunrise')}</span><span>{t('sunset')}</span></div>
    </Metric>
  </div>;
}
