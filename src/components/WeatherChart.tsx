import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useId } from 'react';
import { usePreferences } from '../context/PreferencesContext';

export type ThermalPoint = { label: string; temp: number | null };

export default function WeatherChart({ data }: { data: ThermalPoint[] }) {
  const { formatTemp, translate: t } = usePreferences();
  const fill = useId().replace(/:/g, '');
  return <div className="chart" aria-label={t('temperatureTrend')}>
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} accessibilityLayer margin={{ top: 10, bottom: 0, left: 0, right: 12 }}>
        <defs><linearGradient id={fill} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#8da6bf" stopOpacity={0.47} /><stop offset="100%" stopColor="#8da6bf" stopOpacity={0.05} />
        </linearGradient></defs>
        <CartesianGrid stroke="#d5dce4" vertical={false} strokeDasharray="3 4" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={7} minTickGap={25} tick={{ fill: '#59616d', fontSize: 12 }} />
        <YAxis domain={['auto', 'auto']} tickCount={4} width={44} tickLine={false} axisLine={false}
          tick={{ fill: '#59616d', fontSize: 12 }} tickFormatter={value => formatTemp(value).slice(0, -1)} />
        <Tooltip formatter={value => [typeof value === 'number' ? formatTemp(value) : t('unavailable'), t('temperature')]} />
        <Area type="monotone" dataKey="temp" stroke="#536b84" strokeWidth={2.5} fill={'url(#' + fill + ')'} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  </div>;
}
