import type { WeatherResult } from '../api/openMeteo';
import type { SavedLocation, Units } from '../types';
import { toCelsius } from '../utils/temperature';

export interface WeatherCache {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export type SavedLocationsAction =
  | {
      type: 'add';
      payload: { id: string; units: Units; weather: WeatherResult; fetchedAt: number };
    }
  | { type: 'remove'; payload: { id: string } }
  | { type: 'start'; payload: { id: string } }
  | { type: 'success'; payload: { id: string; weather: WeatherResult; fetchedAt: number } }
  | { type: 'error'; payload: { id: string; message: string } };

function toWeatherCache(weather: WeatherResult, units: Units, fetchedAt: number): WeatherCache {
  return {
    tempC: toCelsius(weather.temperature, units),
    code: weather.weathercode,
    fetchedAt,
  };
}

function replaceItem(
  state: SavedLocation[],
  id: string,
  update: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  return state.map((item) => (item.id === id ? update(item) : item));
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add': {
      const { id, units, weather, fetchedAt } = action.payload;
      const location: SavedLocation = {
        id,
        name: weather.name,
        latitude: weather.latitude,
        longitude: weather.longitude,
        units,
        weather: toWeatherCache(weather, units, fetchedAt),
        status: 'idle',
      };
      return [...state, location];
    }
    case 'remove':
      return state.filter((item) => item.id !== action.payload.id);
    case 'start':
      return replaceItem(state, action.payload.id, (item) => ({
        ...item,
        status: 'loading',
        error: undefined,
      }));
    case 'success': {
      const { id, weather, fetchedAt } = action.payload;
      return replaceItem(state, id, (item) => ({
        ...item,
        status: 'success',
        error: undefined,
        weather: toWeatherCache(weather, item.units, fetchedAt),
      }));
    }
    case 'error':
      return replaceItem(state, action.payload.id, (item) => ({
        ...item,
        status: 'error',
        error: action.payload.message,
      }));
  }
}

export function createAddAction(weather: WeatherResult, units: Units): SavedLocationsAction {
  return {
    type: 'add',
    payload: {
      id: crypto.randomUUID(),
      units,
      weather,
      fetchedAt: Date.now(),
    },
  };
}
