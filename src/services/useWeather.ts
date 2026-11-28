import { useEffect, useState } from 'react';
import { getAir, getCurrent, getForecast, RequestError } from './weatherService';
import type { AirQuality, Coordinates, Forecast, Place, Reading } from '../types/weather';

type Query<T> = { state: 'loading' } | { state: 'error'; limited: boolean } | { state: 'ready'; value: T };
const loading = { state: 'loading' } as const;
export const isLimited = (error: unknown) => error instanceof RequestError && error.status === 429;

export function useWeather(place: Place, onReading: (reading: Reading) => void) {
  const current = useQuery<Reading>(place, getCurrent);
  const forecast = useQuery<Forecast>(place, getForecast);
  const air = useQuery<AirQuality>(place, getAir);
  const reading = current.query.state === 'ready' ? current.query.value : undefined;
  useEffect(() => { if (reading) onReading(reading); }, [reading, onReading]);
  return { current, forecast, air };
}

function useQuery<T>(place: Place, load: (place: Coordinates, signal: AbortSignal) => Promise<T>) {
  const { lat, lon } = place;
  const key = lat + ':' + lon;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; attempt: number; query: Query<T> }>();
  useEffect(() => {
    const controller = new AbortController();
    load({ lat, lon }, controller.signal).then(
      value => { if (!controller.signal.aborted) setResult({ key, attempt, query: { state: 'ready', value } }); },
      error => { if (!controller.signal.aborted) setResult({ key, attempt, query: { state: 'error', limited: isLimited(error) } }); },
    );
    return () => controller.abort();
  }, [lat, lon, key, attempt, load]);
  return {
    query: result?.key === key && result.attempt === attempt ? result.query : loading,
    retry: () => setAttempt(value => value + 1),
  };
}
