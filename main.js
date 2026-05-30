// Store the OpenWeatherMap API Key for authorization
const API_KEY = '6e8bc3d228617bf892f8c932970d97b1';
// Establish the default city name to show when first loaded
const DEFAULT_CITY = 'Accra';
// Cache reference to the input element holding city search queries
const cityInput = document.getElementById('city-input');
// Cache reference to the clickable search action button
const searchBtn = document.getElementById('search-btn');
// Cache reference to the main weather visualization dashboard card
const weatherContent = document.getElementById('weather-content');
// Cache reference to the notification error display block
const errorCard = document.getElementById('error-card');
// Cache reference to the error message text container
const errorMessage = document.getElementById('error-message');
// Cache reference to the visual loading status placeholder
const loadingCard = document.getElementById('loading-card');
// Cache reference to the city and country label element
const cityNameEl = document.getElementById('city-name');
// Cache reference to the main current date label element
const weatherDateEl = document.getElementById('weather-date');
// Cache reference to the main weather state graphic element
const weatherIconEl = document.getElementById('weather-icon');
// Cache reference to the primary metric temperature label
const weatherTempEl = document.getElementById('weather-temp');
// Cache reference to the capitalized weather text description
const weatherDescEl = document.getElementById('weather-desc');
// Cache reference to the human comfort index real-feel label
const feelsLikeEl = document.getElementById('feels-like');
// Cache reference to the air humidity percentage text element
const humidityValEl = document.getElementById('humidity-val');
// Cache reference to the wind speed readout text element
const windValEl = document.getElementById('wind-val');
// Cache reference to the atmospheric pressure readout text element
const pressureValEl = document.getElementById('pressure-val');
// Cache reference to the visual range rating text element
const visibilityValEl = document.getElementById('visibility-val');
// Cache reference to the forecast horizontal cards grid element
const forecastContainer = document.getElementById('forecast-container');

// Implement main asynchronous weather retrieval function
async function fetchWeatherData(city) {
  // Guard clause checking for invalid or empty city queries
  if (!city || city.trim() === '') {
    // End function execution immediately to prevent redundant fetching
    return;
  }
  // Transition UI: Hide active weather stats layout during load
  weatherContent.classList.add('hidden');
  // Transition UI: Hide standard error warnings during load
  errorCard.classList.add('hidden');
  // Transition UI: Reveal animated loading spinner indicator
  loadingCard.classList.remove('hidden');
  // Initialize try block to safely capture network failures
  try {
    // Trigger standard fetch call for instant current weather details
    const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    // Trigger standard fetch call for the 5-day / 3-hour forecast outlook
    const forecastRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
    // Validate current weather HTTP request transaction
    if (!weatherRes.ok || !forecastRes.ok) {
      // Throw custom error when status codes indicate request failure
      throw new Error('City not found or API access limits reached.');
    }
    // Parse weather JSON response body into reactive data payload
    const weatherData = await weatherRes.json();
    // Parse forecast JSON response body into reactive data payload
    const forecastData = await forecastRes.json();
    // Execute DOM update function using parsed data sets
    updateUI(weatherData, forecastData);
  // Enter catch block to process all caught errors
  } catch (error) {
    // Set custom error notification text on validation error
    errorMessage.textContent = error.message || 'Unable to connect to OpenWeatherMap service.';
    // Reveal warning error layout overlay card
    errorCard.classList.remove('hidden');
  // Enter finally block to run concluding layout changes
  } finally {
    // Turn off animated loading spinner element
    loadingCard.classList.add('hidden');
  }
}

// Implement dashboard rendering logic with fresh weather datasets
function updateUI(weather, forecast) {
  // Update city header with real location and country code
  cityNameEl.textContent = `${weather.name}, ${weather.sys.country}`;
  // Formulate dynamic local date and time standard text string
  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  // Set current date label text block in header
  weatherDateEl.textContent = currentDate;
  // Update source link for weather state icon visualization
  weatherIconEl.src = `https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`;
  // Set rounded temperature value in imperial or metric unit layout
  weatherTempEl.textContent = `${Math.round(weather.main.temp)}°C`;
  // Update description label showing local weather conditions
  weatherDescEl.textContent = weather.weather[0].description;
  // Update user comfort metric displaying real-feel temperature
  feelsLikeEl.textContent = `Feels like: ${Math.round(weather.main.feels_like)}°C`;
  // Render humidity telemetry reading as readable percentage
  humidityValEl.textContent = `${weather.main.humidity}%`;
  // Render wind speed telemetry readout in meters per second
  windValEl.textContent = `${weather.wind.speed} m/s`;
  // Render current atmospheric pressure reading in hectopascals
  pressureValEl.textContent = `${weather.main.pressure} hPa`;
  // Calculate visibility distance in kilometers from input meters
  visibilityValEl.textContent = `${(weather.visibility / 1000).toFixed(1)} km`;
  // Process and swap background gradient classes based on weather
  updateTheme(weather.weather[0].main);
  // Clear the existing forecast cards in container before rendering
  forecastContainer.innerHTML = '';
  // Filter forecast timeline lists choosing midday data readings
  let dailyForecasts = forecast.list.filter(item => item.dt_txt.includes('12:00:00'));
  // Safe fallback if midday filters return an empty list
  if (dailyForecasts.length === 0) {
    // Generate subset extracting one index slot per 24 hours
    dailyForecasts = forecast.list.filter((_, idx) => idx % 8 === 0).slice(0, 5);
  }
  // Loop through processed forecast records to generate layout cards
  dailyForecasts.forEach(item => {
    // Parse timestamp integer to create javascript date instance
    const forecastDate = new Date(item.dt * 1000);
    // Extract capitalized short weekday name string
    const weekday = forecastDate.toLocaleDateString('en-US', { weekday: 'short' });
    // Extract formatted calendar month and numerical day
    const dayNumeric = forecastDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    // Create new div wrapper representing the forecast dashboard card
    const card = document.createElement('div');
    // Set responsive nature-inspired organic pebble classes for forecast card
    card.className = 'flex-shrink-0 w-28 bg-stone-900/60 border border-emerald-500/10 rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md p-4 flex flex-col items-center justify-center text-center transition-all duration-300 hover:bg-emerald-950/20 hover:scale-105 snap-center';
    // Inject populated HTML markup layout into the new forecast card with amber/emerald tints
    card.innerHTML = `
      <p class="text-xs font-semibold text-emerald-300">${weekday}</p>
      <p class="text-[10px] text-stone-400/60 mt-0.5">${dayNumeric}</p>
      <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="Icon" class="w-12 h-12 my-2 filter drop-shadow">
      <p class="text-base font-bold text-amber-200">${Math.round(item.main.temp)}°C</p>
      <p class="text-[10px] text-emerald-400/70 mt-1 capitalize truncate w-full">${item.weather[0].main}</p>
    `;
    // Append the newly designed card node to forecast grid container
    forecastContainer.appendChild(card);
  });
  // Reveal weather content panel using class removal
  weatherContent.classList.remove('hidden');
}

// Implement background dashboard theme gradient shifts using organic tones
function updateTheme(condition) {
  // Cache pointer to standard document body tag
  const body = document.body;
  // Define permanent layout styles resetting variables each time
  const baseClasses = 'min-h-screen text-stone-100 flex flex-col items-center justify-center p-4 transition-all duration-1000 ease-in-out md:p-8 ';
  // Condition structure: Clear, bright sunny gradients using terracotta sand colors
  if (condition === 'Clear') {
    // Render desert sunset gradient with earthy terracotta tones
    body.className = baseClasses + 'bg-gradient-to-br from-amber-900 via-orange-850 to-stone-950';
  // Condition structure: Moody moss green misty forest clouds
  } else if (condition === 'Clouds') {
    // Render organic overcast forest green theme
    body.className = baseClasses + 'bg-gradient-to-br from-stone-850 via-emerald-950 to-stone-900';
  // Condition structure: Rain moss sage swamp
  } else if (condition === 'Rain' || condition === 'Drizzle') {
    // Render deep wet organic moss rain theme
    body.className = baseClasses + 'bg-gradient-to-br from-emerald-950 via-slate-900 to-stone-950';
  // Condition structure: Severe storm clouds
  } else if (condition === 'Thunderstorm') {
    // Render stormy dark charcoal and deep emerald theme
    body.className = baseClasses + 'bg-gradient-to-br from-stone-950 via-emerald-950 to-stone-950';
  // Condition structure: Cold frost snowy layout
  } else if (condition === 'Snow') {
    // Render winter teal frosted pine theme
    body.className = baseClasses + 'bg-gradient-to-br from-slate-900 via-teal-950 to-stone-900';
  // Condition structure: Foggy atmospheric default
  } else {
    // Render standard default organic deep stone emerald theme
    body.className = baseClasses + 'bg-gradient-to-br from-stone-900 via-emerald-950 to-stone-900';
  }
}

// Add click trigger event registration to input search button
searchBtn.addEventListener('click', () => {
  // Read value and dispatch network fetching procedure
  fetchWeatherData(cityInput.value);
});

// Add keyboard Enter press listener registration on the text input
cityInput.addEventListener('keydown', (event) => {
  // Check if input key matches the Enter button
  if (event.key === 'Enter') {
    // Read search input value and dispatch network fetch
    fetchWeatherData(cityInput.value);
  }
});

// Trigger initial data load displaying default Accra weather
fetchWeatherData(DEFAULT_CITY);
