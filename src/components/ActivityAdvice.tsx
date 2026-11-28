import { Car, Footprints, Umbrella, type LucideIcon } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import type { Current } from '../types/weather';

type AdviceKey = 'good' | 'moderate' | 'bad' | 'unavailable';

export function ActivityAdvice({ reading, rain }: { reading: Current; rain: number | null }) {
  const { translate: t } = usePreferences();
  const { temp, wind, code, uv } = reading;
  const running: AdviceKey = (temp != null && temp > 30) || (rain != null && rain > 70) ? 'bad' :
    (temp != null && temp > 25) || (wind != null && wind > 20) ? 'moderate' :
    temp == null || wind == null || rain == null ? 'unavailable' : 'good';
  const driving: AdviceKey = (rain != null && rain > 80) || (code != null && code > 90) ? 'bad' :
    rain != null && rain > 40 ? 'moderate' : rain == null || code == null ? 'unavailable' : 'good';
  const outdoor: AdviceKey = uv == null ? 'unavailable' : uv > 8 ? 'bad' : uv > 5 ? 'moderate' : 'good';
  const activities: [LucideIcon, string, AdviceKey][] = [[Footprints, 'running', running], [Car, 'driving', driving], [Umbrella, 'outdoor', outdoor]];
  return <div className="activity-list" aria-label={t('activity')}>
    {activities.map(([Icon, name, score]) => <article className="activity" key={name}><Icon size={19} />
      <div><h3>{t(name)}</h3><p className={score}>{t(score)}</p></div></article>)}
  </div>;
}
