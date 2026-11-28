import type { AirQuality, Condition, Coordinates, Current, Forecast, Language, Place, Reading } from '../types/weather';

export const madrid: Place = { name: 'Madrid', country: 'ES', lat: 40.4168, lon: -3.7038 };

export function condition(code: number | null): Condition | null {
  if (code == null) return null;
  if (code <= 1) return 'Clear';
  if (code <= 3) return 'Clouds';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67 || (code >= 80 && code <= 82)) return 'Rain';
  if (code <= 86) return 'Snow';
  return 'Thunderstorm';
}

export class RequestError extends Error {
  readonly status: number;
  constructor(status: number) {
    super('Weather request failed');
    this.status = status;
  }
}

async function request<T>(base: string, query: Record<string, string | number>, signal: AbortSignal): Promise<T> {
  const url = new URL(base);
  Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, String(value)));
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]) });
  if (!response.ok) throw new RequestError(response.status);
  return response.json();
}

type SearchResult = { name: string; latitude: number; longitude: number; country_code?: string; admin1?: string };
export async function searchPlaces(input: string, lang: Language, signal: AbortSignal): Promise<Place[]> {
  const [name, country] = input.split(',').map(part => part.trim());
  if (name.length < 2) return [];
  const countryFilter: Record<string, string> = country && /^[A-Za-z]{2}$/.test(country) ? { countryCode: country.toUpperCase() } : {};
  const data = await request<{ results?: SearchResult[] }>('https://geocoding-api.open-meteo.com/v1/search',
    { name, language: lang, count: 6, ...countryFilter }, signal);
  return (data.results ?? []).map(item => ({
    name: item.name, lat: item.latitude, lon: item.longitude, country: item.country_code, region: item.admin1,
  }));
}

export async function locateName(point: Coordinates, lang: Language, signal: AbortSignal): Promise<Place> {
  const data = await request<{ city?: string; locality?: string; principalSubdivision?: string; countryCode?: string }>(
    'https://api-bdc.net/data/reverse-geocode-client',
    { latitude: point.lat, longitude: point.lon, localityLanguage: lang }, signal);
  return { ...point, name: data.city || data.locality || data.principalSubdivision || '', country: data.countryCode };
}

const forecastUrl = 'https://api.open-meteo.com/v1/forecast';
const fields = 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure,visibility,uv_index,weather_code,is_day,precipitation_probability';
const dailyFields = 'temperature_2m_min,temperature_2m_max,weather_code,precipitation_probability_max,sunrise,sunset';
const params = ({ lat, lon }: Coordinates) => ({ latitude: lat, longitude: lon, timezone: 'auto', timeformat: 'unixtime' });
type Values = Record<string, number | null | undefined>;
type Series = { time: number[] } & Record<string, (number | null)[] | undefined>;

function mapReading(time: number, value: (key: string) => number | null | undefined): Current {
  return {
    time, temp: value('temperature_2m') ?? null, feels: value('apparent_temperature') ?? null,
    humidity: value('relative_humidity_2m') ?? null, wind: value('wind_speed_10m') ?? null,
    direction: value('wind_direction_10m') ?? null, pressure: value('surface_pressure') ?? null,
    visibility: value('visibility') ?? null, uv: value('uv_index') ?? null,
    rain: value('precipitation_probability') ?? null,
    code: value('weather_code') ?? null, day: value('is_day') !== 0,
  };
}

export async function getCurrent(point: Coordinates, signal: AbortSignal): Promise<Reading> {
  const data = await request<{ timezone: string; current: Values & { time: number } }>(
    forecastUrl, { ...params(point), current: fields }, signal);
  return { current: mapReading(data.current.time, key => data.current[key]), zone: data.timezone };
}

export async function getForecast(point: Coordinates, signal: AbortSignal): Promise<Forecast> {
  const data = await request<{ timezone: string; hourly?: Series; daily?: Series }>(forecastUrl, {
    ...params(point), hourly: fields, daily: dailyFields, forecast_days: 7,
  }, signal);
  const { hourly, daily } = data;
  return {
    zone: data.timezone,
    hours: hourly?.time.map((time, i) => mapReading(time, key => hourly[key]?.[i])) ?? [],
    days: daily?.time.map((time, i) => ({
      time, min: daily.temperature_2m_min?.[i] ?? null, max: daily.temperature_2m_max?.[i] ?? null,
      code: daily.weather_code?.[i] ?? null, rain: daily.precipitation_probability_max?.[i] ?? null,
      rise: daily.sunrise?.[i] ?? null, set: daily.sunset?.[i] ?? null,
    })) ?? [],
  };
}

export async function getAir(point: Coordinates, signal: AbortSignal): Promise<AirQuality> {
  const data = await request<{ current?: { us_aqi?: number | null }; hourly?: Series }>(
    'https://air-quality-api.open-meteo.com/v1/air-quality',
    { ...params(point), current: 'us_aqi', hourly: 'us_aqi' }, signal);
  const { hourly } = data;
  return {
    current: data.current?.us_aqi ?? null,
    hours: hourly?.time.map((time, index) => ({ time, value: hourly.us_aqi?.[index] ?? null })) ?? [],
  };
}
