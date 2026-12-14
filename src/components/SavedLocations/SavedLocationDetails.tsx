import type { SavedLocation } from '../../types';
import { formatTemperature } from '../../utils/temperature';
import { describeWeather } from '../../utils/weather';

interface SavedLocationDetailsProps {
  location: SavedLocation;
}

export function SavedLocationDetails({ location }: SavedLocationDetailsProps) {
  const { units, status } = location;

  return (
    <div className="saved-locations__info">
      <span className="saved-locations__name">{location.name}</span>
      {location.weather && (
        <span className="saved-locations__weather">
          {`${formatTemperature(location.weather.tempC, units)} · ${describeWeather(location.weather.code)}`}
        </span>
      )}
      {status === 'loading' && <span className="saved-locations__status">Loading…</span>}
      {status === 'error' && <span className="saved-locations__error">{location.error}</span>}
    </div>
  );
}
