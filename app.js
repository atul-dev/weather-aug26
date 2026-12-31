// Get your free API key at https://openweathermap.org/api
// The key is not stored in this repository. It comes from config.js (ignored by
// git, copy config.example.js) or, if that file is missing, from the key you
// type once into the page, which is kept in this browser's localStorage.
const API_KEY_STORAGE = 'owmApiKey';
let API_KEY = (window.WEATHER_CONFIG && window.WEATHER_CONFIG.apiKey) || localStorage.getItem(API_KEY_STORAGE) || '';

function ensureApiKey() {
  if (API_KEY) return true;
  const entered = (window.prompt('Enter your OpenWeather API key (it stays in this browser):') || '').trim();
  if (!entered) {
    document.getElementById('weather').textContent = 'An OpenWeather API key is needed. See README.md.';
    return false;
  }
  API_KEY = entered;
  localStorage.setItem(API_KEY_STORAGE, entered);
  return true;
}


const cityInput = document.getElementById('city');
const suggestionsBox = document.getElementById('suggestions');

// Show suggestions as user types
cityInput.addEventListener('input', async () => {
  const query = cityInput.value.trim();
  if (query.length < 2) {
    hideSuggestions();
    return;
  }
  if (!ensureApiKey()) return;

  try {
    const res = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`
    );
    const cities = await res.json();

    if (cities && cities.length > 0) {
      showSuggestions(cities);
    } else {
      hideSuggestions();
    }
  } catch (err) {
    console.error('Error fetching suggestions:', err);
    hideSuggestions();
  }
});

function showSuggestions(cities) {
  suggestionsBox.innerHTML = '';
  cities.forEach(city => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';
    // Display: City, Country (and state if US)
    const display = city.state ? `${city.name}, ${city.state}, ${city.country}` : `${city.name}, ${city.country}`;
    div.textContent = display;
    
    div.addEventListener('click', () => {
      cityInput.value = city.name; // or use full display name
      hideSuggestions();
      getWeatherByCoords(city.lat, city.lon); // Optional: fetch weather directly
    });
    
    suggestionsBox.appendChild(div);
  });
  suggestionsBox.style.display = 'block';
}

function hideSuggestions() {
  suggestionsBox.style.display = 'none';
}

// Close suggestions when clicking elsewhere
document.addEventListener('click', (e) => {
  if (!cityInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
    hideSuggestions();
  }
});

// --- Weather Fetching ---
async function getWeather() {
  const city = cityInput.value.trim();
  if (!city) return;
  if (!ensureApiKey()) return;

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data = await res.json();
    displayWeather(data);
  } catch (err) {
    document.getElementById('weather').innerHTML = 'Error loading weather.';
  }
}

// Optional: Fetch weather using lat/lon (more accurate)
async function getWeatherByCoords(lat, lon) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
  );
  const data = await res.json();
  displayWeather(data);
}

function displayWeather(data) {
  if (data.cod === 200) {
    document.getElementById('weather').innerHTML = 
      `<strong>${data.name}</strong>: ${data.main.temp}°C, ${data.weather[0].description}`;
  } else {
    document.getElementById('weather').innerHTML = 'City not found!';
  }
}