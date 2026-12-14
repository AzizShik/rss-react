import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WeatherCard } from './WeatherCard';

const weather = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  temperature: 12.7,
  weathercode: 3,
  windspeed: 15,
};

describe('WeatherCard', () => {
  it('renders the city, temperature, conditions and wind in metric', () => {
    render(<WeatherCard weather={weather} units="metric" />);

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('12.7 °C')).toBeInTheDocument();
    expect(screen.getByText('Overcast')).toBeInTheDocument();
    expect(screen.getByText('Wind: 15 km/h')).toBeInTheDocument();
  });

  it('renders imperial units when units is imperial', () => {
    render(<WeatherCard weather={weather} units="imperial" />);

    expect(screen.getByText('12.7 °F')).toBeInTheDocument();
    expect(screen.getByText('Wind: 15 mph')).toBeInTheDocument();
  });
});
