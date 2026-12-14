import { describe, expect, it } from 'vitest';
import { formatTemperature, toCelsius } from './temperature';

describe('temperature utils', () => {
  it('converts imperial temperatures to Celsius and leaves metric as is', () => {
    expect(toCelsius(32, 'imperial')).toBe(0);
    expect(toCelsius(12.7, 'metric')).toBe(12.7);
  });

  it('formats metric and imperial temperatures for display', () => {
    expect(formatTemperature(12.7, 'metric')).toBe('12.7°C');
    expect(formatTemperature(12.777, 'imperial')).toBe('55°F');
  });
});
