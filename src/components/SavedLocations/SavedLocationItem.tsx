import { useEffect, type Dispatch } from 'react';
import { fetchWeather } from '../../api/openMeteo';
import type { SavedLocationsAction } from '../../state/savedLocations';
import type { SavedLocation } from '../../types';
import { isAbortError, toErrorMessage } from '../../utils/errors';
import { SavedLocationDetails } from './SavedLocationDetails';

interface SavedLocationItemProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  const { id, name, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') return;
    const controller = new AbortController();
    fetchWeather(name, units, { signal: controller.signal })
      .then((result) => {
        dispatch({ type: 'success', payload: { id, weather: result, fetchedAt: Date.now() } });
      })
      .catch((err: unknown) => {
        if (isAbortError(err)) return;
        dispatch({ type: 'error', payload: { id, message: toErrorMessage(err) } });
      });
    return () => controller.abort();
  }, [dispatch, id, name, status, units]);

  return (
    <li className="saved-locations__item">
      <SavedLocationDetails location={location} />
      <div className="saved-locations__actions">
        <button
          className="saved-locations__button"
          type="button"
          aria-label={`Refetch ${name}`}
          disabled={status === 'loading'}
          onClick={() => dispatch({ type: 'start', payload: { id } })}
        >
          Refetch
        </button>
        <button
          className="saved-locations__button"
          type="button"
          aria-label={`Remove ${name}`}
          onClick={() => dispatch({ type: 'remove', payload: { id } })}
        >
          Remove
        </button>
      </div>
    </li>
  );
}
