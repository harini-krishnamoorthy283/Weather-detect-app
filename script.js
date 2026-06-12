// ───────────────────────────────────────────
//  CONFIGURATION — paste your API key here
// ───────────────────────────────────────────
const API_KEY = "8f2877a410acf01a8e9c5c8734035279";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// ── State ──
let currentData = null;
let isCelsius = true;

// ── DOM references ──
const cityInput    = document.getElementById("cityInput");
const searchBtn    = document.getElementById("searchBtn");
const weatherCard  = document.getElementById("weather-card");
const errorMsg     = document.getElementById("error-msg");
const celsiusBtn   = document.getElementById("celsiusBtn");
const fahrenheitBtn= document.getElementById("fahrenheitBtn");

// ── Weather icons based on condition code ──
function getWeatherIcon(code) {
  if (code >= 200 && code < 300) return "⛈";
  if (code >= 300 && code < 400) return "🌦";
  if (code >= 500 && code < 600) return "🌧";
  if (code >= 600 && code < 700) return "❄";
  if (code >= 700 && code < 800) return "🌫";
  if (code === 800)               return "☀";
  if (code === 801 || code === 802) return "🌤";
  return "☁";
}

// ── Format Unix timestamp to HH:MM ──
function formatTime(unix, offset) {
  const date = new Date((unix + offset) * 1000);
  const h = date.getUTCHours().toString().padStart(2, "0");
  const m = date.getUTCMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

// ── Convert Kelvin → Celsius / Fahrenheit ──
function kelvinTo(k, celsius) {
  return celsius
    ? Math.round(k - 273.15) + "°C"
    : Math.round((k - 273.15) * 9/5 + 32) + "°F";
}

// ── Render data to UI ──
function renderWeather(data) {
  const { name, sys, weather, main, wind, visibility, clouds, timezone } = data;

  document.getElementById("city-name").textContent = name;
  document.getElementById("country-date").textContent =
    `${sys.country} · ${new Date().toLocaleDateString("en-US", { weekday:"long", month:"short", day:"numeric" })}`;

  document.getElementById("weather-icon").textContent = getWeatherIcon(weather[0].id);
  document.getElementById("temperature").textContent  = kelvinTo(main.temp, isCelsius);
  document.getElementById("description").textContent  = weather[0].description;
  document.getElementById("humidity").textContent     = main.humidity + "%";
  document.getElementById("wind").textContent         = Math.round(wind.speed * 3.6) + " km/h";
  document.getElementById("visibility").textContent   = (visibility / 1000).toFixed(1) + " km";
  document.getElementById("feels-like").textContent   = kelvinTo(main.feels_like, isCelsius);
  document.getElementById("pressure").textContent     = main.pressure + " hPa";
  document.getElementById("clouds").textContent       = clouds.all + "%";
  document.getElementById("sunrise").textContent      = formatTime(sys.sunrise, timezone);
  document.getElementById("sunset").textContent       = formatTime(sys.sunset, timezone);

  weatherCard.classList.remove("hidden");
  errorMsg.classList.add("hidden");
}

// ── Fetch weather from API ──
async function fetchWeather(city) {
  try {
    const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) throw new Error("City not found");

    currentData = await response.json();
    renderWeather(currentData);

  } catch (err) {
    weatherCard.classList.add("hidden");
    errorMsg.classList.remove("hidden");
  }
}

// ── Event: Search button ──
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) fetchWeather(city);
});

// ── Event: Enter key ──
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

// ── Event: Unit toggle ──
celsiusBtn.addEventListener("click", () => {
  isCelsius = true;
  celsiusBtn.classList.add("active");
  fahrenheitBtn.classList.remove("active");
  if (currentData) renderWeather(currentData);
});

fahrenheitBtn.addEventListener("click", () => {
  isCelsius = false;
  fahrenheitBtn.classList.add("active");
  celsiusBtn.classList.remove("active");
  if (currentData) renderWeather(currentData);
});

// ── Load with default city ──
fetchWeather("London");