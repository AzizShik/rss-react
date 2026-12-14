import type { Units } from '../types';

export function toCelsius(temperature: number, units: Units): number {
  return units === 'imperial' ? ((temperature - 32) * 5) / 9 : temperature;
}

export function formatTemperature(tempC: number, units: Units): string {
  const value = units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;
  const rounded = Math.round(value * 10) / 10;
  return `${rounded}°${units === 'imperial' ? 'F' : 'C'}`;
}
