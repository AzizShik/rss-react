import type { Dispatch } from 'react';
import type { SavedLocationsAction } from '../../state/savedLocations';
import type { SavedLocation } from '../../types';
import { SavedLocationItem } from './SavedLocationItem';
import './SavedLocations.css';

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  return (
    <section className="saved-locations" aria-labelledby="saved-locations-title">
      <h2 className="saved-locations__title" id="saved-locations-title">
        Saved locations
      </h2>
      {locations.length === 0 ? (
        <p className="saved-locations__empty">No saved locations yet.</p>
      ) : (
        <ul className="saved-locations__list">
          {locations.map((location) => (
            <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}
