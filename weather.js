(() => {
  const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=42.56&longitude=27.52&current=temperature_2m,weather_code,wind_speed_10m,is_day&timezone=Europe%2FSofia';
  const descriptions = {
    0: 'Clear sky', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Freezing fog',
    51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
    56: 'Light freezing drizzle', 57: 'Heavy freezing drizzle',
    61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
    66: 'Light freezing rain', 67: 'Heavy freezing rain',
    71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
    80: 'Light rain showers', 81: 'Rain showers', 82: 'Heavy rain showers',
    85: 'Light snow showers', 86: 'Heavy snow showers',
    95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail'
  };
  const temperature = document.getElementById('weather-temp');
  const condition = document.getElementById('weather-condition');
  const detail = document.getElementById('weather-detail');

  const panel = document.getElementById('weather');

  function sceneFor(code) {
    if (!(code in descriptions)) return 'neutral';
    if (code < 2) return 'clear';
    if (code <= 3) return code === 2 ? 'broken-cloud' : 'cloudy';
    if (code <= 48) return 'fog';
    if (code >= 95) return 'storm';
    if ((code >= 71 && code <= 77) || code >= 85) return 'snow';
    return 'rain';
  }

  async function refresh() {
    if (document.hidden) return;
    try {
      const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error('Weather request failed');
      const { current } = await response.json();
      if (!Number.isFinite(current?.temperature_2m) || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(current.time)) {
        throw new Error('Incomplete weather reading');
      }
      panel.dataset.scene = sceneFor(current.weather_code);
      panel.dataset.night = String(current.is_day === 0);
      temperature.textContent = Math.round(current.temperature_2m) + '°C';
      condition.textContent = descriptions[current.weather_code] || 'Current conditions';
      const wind = Number.isFinite(current.wind_speed_10m) ? 'Wind ' + Math.round(current.wind_speed_10m) + ' km/h · ' : '';
      detail.textContent = wind + current.time.slice(11) + ' local time';
    } catch {
      delete panel.dataset.scene;
      delete panel.dataset.night;
      temperature.textContent = '';
      condition.textContent = 'Weather temporarily unavailable';
      detail.textContent = '';
    }
  }
  refresh();
  setInterval(refresh, 15 * 60 * 1000);
  document.addEventListener('visibilitychange', refresh);
})();
