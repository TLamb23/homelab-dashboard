import axios from 'axios';

const cache = {};
const TTL = 1000 * 60 * 10; // 10 min cache

export async function getWeather(city) {
  const key = city.toLowerCase().trim();
  const now = Date.now();
  if (cache[key] && now - cache[key].ts < TTL) return cache[key].data;

  try {
    const res = await axios.get(`https://wttr.in/${encodeURIComponent(key)}?format=j1`, {
      timeout: 8000,
      headers: { 'User-Agent': 'homelab-dashboard/1.0' },
    });

    const c = res.data.current_condition?.[0];
    if (!c) throw new Error('No weather data');

    const code = parseInt(c.weatherCode);
    const data = {
      city,
      tempF: parseInt(c.temp_F),
      tempC: parseInt(c.temp_C),
      feelsLikeF: parseInt(c.FeelsLikeF),
      feelsLikeC: parseInt(c.FeelsLikeC),
      humidity: parseInt(c.humidity),
      windMph: parseInt(c.windspeedMiles),
      desc: c.weatherDesc?.[0]?.value ?? '',
      icon: weatherIcon(code),
      code,
    };

    cache[key] = { data, ts: now };
    return data;
  } catch (err) {
    return { city, error: err.message };
  }
}

function weatherIcon(code) {
  if (code === 113) return '☀️';
  if (code === 116) return '⛅';
  if ([119, 122].includes(code)) return '☁️';
  if ([143, 248, 260].includes(code)) return '🌫️';
  if ([200, 386, 389, 392, 395].includes(code)) return '⛈️';
  if ([227, 230, 323, 326, 329, 332, 335, 338, 371, 374, 377].includes(code)) return '❄️';
  if (code >= 293 && code <= 314) return '🌧️';
  if (code >= 353 && code <= 359) return '🌦️';
  if (code >= 362 && code <= 377) return '🌨️';
  if (code >= 176 && code <= 185) return '🌦️';
  return '🌡️';
}
