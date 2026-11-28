export type Language = 'es' | 'en';
export type Condition = 'Clear' | 'Clouds' | 'Fog' | 'Drizzle' | 'Rain' | 'Snow' | 'Thunderstorm';
export type Coordinates = { lat: number; lon: number };
export type Place = Coordinates & { name: string; country?: string; region?: string };
export type SavedPlace = { city: string; country?: string; coord?: Coordinates; temp?: number | null };
export type Current = {
  time: number;
  temp: number | null;
  feels: number | null;
  humidity: number | null;
  wind: number | null;
  direction: number | null;
  pressure: number | null;
  visibility: number | null;
  uv: number | null;
  code: number | null;
  day: boolean;
  rain: number | null;
};
export type Hour = Current;
export type Day = {
  time: number;
  min: number | null;
  max: number | null;
  code: number | null;
  rain: number | null;
  rise: number | null;
  set: number | null;
};
export type Forecast = { zone: string; hours: Hour[]; days: Day[] };
export type Reading = { current: Current; zone: string };


export type AirQuality = { current: number | null; hours: { time: number; value: number | null }[] };
