import type { WeatherResult } from '../../api/openMeteo';
import type { Units } from '../../types';
import { describeWeather } from '../../utils/weather';
import './WeatherCard.css';

interface WeatherCardProps {
  weather: WeatherResult;
  units: Units;
  onSave?: () => void;
}

export function WeatherCard({ weather, units, onSave }: WeatherCardProps) {
  const unitSuffix = units === 'imperial' ? '°F' : '°C';
  const windUnit = units === 'imperial' ? 'mph' : 'km/h';

  return (
    <article className="weather-card">
      <h2 className="weather-card__city">{weather.name}</h2>
      <p className="weather-card__temp">
        {weather.temperature} {unitSuffix}
      </p>
      <p className="weather-card__desc">{describeWeather(weather.weathercode)}</p>
      <p className="weather-card__wind">
        Wind: {weather.windspeed} {windUnit}
      </p>
      {onSave && (
        <button className="weather-card__save" type="button" onClick={onSave}>
          Save
        </button>
      )}
    </article>
  );
}
