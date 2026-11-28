import { usePreferences } from '../context/PreferencesContext';
import type { Current } from '../types/weather';

export function AISummary({ reading, rain }: { reading: Current; rain: number | null }) {
  const { translate: t } = usePreferences();
  const { uv, temp, wind, code } = reading;
  const tips = [];
  if (uv != null && uv > 7) tips.push(t('strongUv'));
  if (temp != null && temp > 30) tips.push(t('aiHot'));
  if (temp != null && temp < 10) tips.push(t('aiCold'));
  if ((rain != null && rain > 40) || (code != null && code >= 51 && code !== 71 && code !== 73 && code !== 75 && code !== 77 && code !== 85 && code !== 86)) tips.push(t('aiRain'));
  if (wind != null && wind > 25) tips.push(t('aiWindy'));
  if (!tips.length && code != null && code <= 3) tips.push(t(code > 1 ? 'aiCloudy' : 'aiGoodDay'));
  return <p className="summary">{tips.join(' ') || t('noAdvice')}</p>;
}
