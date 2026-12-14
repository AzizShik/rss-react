import type { WeatherResult } from '../../api/openMeteo';
import type { Units } from '../../types';
import './WeatherCard.css';

interface WeatherCardProps {
  weather: WeatherResult;
  units: Units;
}

const WEATHER_DESCRIPTIONS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Dense drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with hail',
};

export function WeatherCard({ weather, units }: WeatherCardProps) {
  const unitSuffix = units === 'imperial' ? '°F' : '°C';
  const windUnit = units === 'imperial' ? 'mph' : 'km/h';
  const description = WEATHER_DESCRIPTIONS[weather.weathercode] ?? 'Unknown conditions';

  return (
    <article className="weather-card">
      <h2 className="weather-card__city">{weather.name}</h2>
      <p className="weather-card__temp">
        {weather.temperature} {unitSuffix}
      </p>
      <p className="weather-card__desc">{description}</p>
      <p className="weather-card__wind">
        Wind: {weather.windspeed} {windUnit}
      </p>
    </article>
  );
}
