import { describe, expect, it } from 'vitest';
import type { WeatherResult } from '../api/openMeteo';
import type { SavedLocation } from '../types';
import { savedLocationsReducer } from './savedLocations';

const london: WeatherResult = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  temperature: 12.7,
  weathercode: 3,
  windspeed: 15,
};

function makeSaved(id: string): SavedLocation {
  return {
    id,
    name: 'Paris',
    latitude: 48.85,
    longitude: 2.35,
    units: 'metric',
    status: 'idle',
  };
}

function addLondon(state: SavedLocation[]) {
  return savedLocationsReducer(state, {
    type: 'add',
    payload: { id: '1', units: 'metric', weather: london, fetchedAt: 1000 },
  });
}

describe('savedLocationsReducer: add/remove', () => {
  it('adds a location as idle with weather mapped to the cache shape', () => {
    const next = addLondon([]);
    expect(next).toEqual([
      {
        id: '1',
        name: 'London',
        latitude: 51.5,
        longitude: -0.12,
        units: 'metric',
        weather: { tempC: 12.7, code: 3, fetchedAt: 1000 },
        status: 'idle',
      },
    ]);
  });

  it('keeps existing places and does not mutate the previous state on add', () => {
    const state = [makeSaved('a')];
    const next = addLondon(state);
    expect(next).toHaveLength(2);
    expect(next[0]).toBe(state[0]);
    expect(state).toHaveLength(1);
  });

  it('removes a location by id and leaves the other references intact', () => {
    const state = [makeSaved('a'), makeSaved('b')];
    const next = savedLocationsReducer(state, { type: 'remove', payload: { id: 'a' } });
    expect(next).toEqual([state[1]]);
    expect(next[0]).toBe(state[1]);
    expect(state).toHaveLength(2);
  });
});

describe('savedLocationsReducer: refetch lifecycle', () => {
  it('start sets loading and clears the previous error only for that item', () => {
    const target = { ...makeSaved('a'), status: 'error' as const, error: 'boom' };
    const other = makeSaved('b');
    const next = savedLocationsReducer([target, other], { type: 'start', payload: { id: 'a' } });
    expect(next[0]).toMatchObject({ status: 'loading' });
    expect(next[0].error).toBeUndefined();
    expect(next[0]).not.toBe(target);
    expect(next[1]).toBe(other);
  });

  it('success stores fresh weather and sets success', () => {
    const state = [{ ...makeSaved('a'), status: 'loading' as const }];
    const next = savedLocationsReducer(state, {
      type: 'success',
      payload: { id: 'a', weather: london, fetchedAt: 2000 },
    });
    expect(next[0]).toMatchObject({
      status: 'success',
      weather: { tempC: 12.7, code: 3, fetchedAt: 2000 },
    });
    expect(next[0].error).toBeUndefined();
  });

  it('error keeps cached weather and stores the message', () => {
    const state = [{ ...makeSaved('a'), status: 'loading' as const }];
    const next = savedLocationsReducer(state, {
      type: 'error',
      payload: { id: 'a', message: 'City not found' },
    });
    expect(next[0]).toMatchObject({ status: 'error', error: 'City not found' });
  });

  it('ignores actions for an unknown id', () => {
    const state = [makeSaved('a')];
    const next = savedLocationsReducer(state, { type: 'start', payload: { id: 'zzz' } });
    expect(next[0]).toBe(state[0]);
  });
});
