import type { Units } from '../types';

export interface WeatherResult {
  name: string;
  latitude: number;
  longitude: number;
  temperature: number;
  weathercode: number;
  windspeed: number;
}

interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
}

interface GeoResponse {
  results?: GeoResult[];
}

interface ForecastResponse {
  current_weather?: {
    temperature: number;
    windspeed: number;
    weathercode: number;
  };
}

export async function fetchWeather(
  city: string,
  units: Units,
  { signal }: { signal: AbortSignal },
): Promise<WeatherResult> {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

  const geoResponse = await fetch(geoUrl, { signal });

  if (!geoResponse.ok) {
    throw new Error(`Geocoding service unavailable (HTTP ${geoResponse.status})`);
  }

  const geoData = (await geoResponse.json()) as GeoResponse;

  const first = geoData.results?.[0];

  if (!first) {
    throw new Error('City not found');
  }

  const temperatureUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${first.latitude}&longitude=${first.longitude}&current_weather=true&temperature_unit=${temperatureUnit}&wind_speed_unit=${units === 'imperial' ? 'mph' : 'kmh'}`;

  const weatherResponse = await fetch(weatherUrl, { signal });

  if (!weatherResponse.ok) {
    throw new Error(`Weather service unavailable (HTTP ${weatherResponse.status})`);
  }

  const forecast = (await weatherResponse.json()) as ForecastResponse;
  const current = forecast.current_weather;

  if (!current) {
    throw new Error('Current weather data unavailable');
  }

  return {
    name: first.name,
    latitude: first.latitude,
    longitude: first.longitude,
    temperature: current.temperature,
    weathercode: current.weathercode,
    windspeed: current.windspeed,
  };
}
