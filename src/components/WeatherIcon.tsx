import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Moon, Sun } from 'lucide-react';
import { condition } from '../services/weatherService';

export function WeatherIcon({ code, daylight = true, size = 24 }: { code: number | null; daylight?: boolean; size?: number }) {
  const state = condition(code);
  const Icon = state === 'Clear' ? (daylight ? Sun : Moon) : state === 'Clouds' ? (code === 2 && daylight ? CloudSun : Cloud) :
    state === 'Rain' ? CloudRain : state === 'Snow' ? CloudSnow : state === 'Thunderstorm' ? CloudLightning :
    state === 'Drizzle' ? CloudDrizzle : CloudFog;
  return state ? <Icon className={'weather-icon ' + state.toLowerCase()} size={size} strokeWidth={1.65} aria-hidden="true" /> : <span aria-hidden="true">—</span>;
}
