import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('https://geocoding-api.open-meteo.com/v1/search', ({ request }) => {
    const name = new URL(request.url).searchParams.get('name');

    if (name === 'London') {
      return HttpResponse.json({
        results: [{ name: 'London', latitude: 51.5, longitude: -0.12 }],
      });
    }

    return HttpResponse.json({ results_count: 0 });
  }),

  http.get('https://api.open-meteo.com/v1/forecast', () => {
    return HttpResponse.json({
      current_weather: { temperature: 12.7, windspeed: 15, weathercode: 3 },
    });
  }),
];
