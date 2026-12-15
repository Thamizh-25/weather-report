
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./Weather.css";

const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";

// Read saved browser data safely
const readStorage = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

// Convert timestamps into dates using the city's timezone
const localDateKey = (timestamp, timezone) =>
  new Date((timestamp + timezone) * 1000)
    .toISOString()
    .slice(0, 10);

function Weather() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("metric");
  const [favorites, setFavorites] = useState(() =>
    readStorage("weatherly-favorites")
  );
  const [recent, setRecent] = useState(() =>
    readStorage("weatherly-recent")
  );
  const [activeTab, setActiveTab] = useState("hourly");
  const [lastUpdated, setLastUpdated] = useState(null);

  const temperatureUnit = unit === "metric" ? "°C" : "°F";
  const speedUnit = unit === "metric" ? "m/s" : "mph";

  // Save favourites
  useEffect(() => {
    localStorage.setItem("weatherly-favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Save recent searches
  useEffect(() => {
    localStorage.setItem("weatherly-recent", JSON.stringify(recent));
  }, [recent]);

  // Fetch current weather and 5-day forecast
  const loadWeather = useCallback(
    async (location, selectedUnit = unit) => {
      if (!API_KEY) {
        setError("API key not found. Check your existing .env configuration.");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params = {
          appid: API_KEY,
          units: selectedUnit,
        };

        const [currentResponse, forecastResponse] = await Promise.all([
          axios.get(`${BASE_URL}/weather`, {
            params: { ...params, q: location },
          }),
          axios.get(`${BASE_URL}/forecast`, {
            params: { ...params, q: location },
          }),
        ]);

        setWeather(currentResponse.data);
        setForecast(forecastResponse.data.list || []);
        setLastUpdated(new Date());

        const foundCity = currentResponse.data.name;

        setRecent((previous) =>
          [
            foundCity,
            ...previous.filter(
              (item) => item.toLowerCase() !== foundCity.toLowerCase()
            ),
          ].slice(0, 6)
        );
      } catch (err) {
        setWeather(null);
        setForecast([]);

        if (err.response?.status === 404) {
          setError("City not found. Check the spelling and try again.");
        } else if (err.response?.status === 401) {
          setError(
            "Weather API authentication failed. Check your existing API key."
          );
        } else {
          setError("Unable to load weather data. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    },
    [unit]
  );

  // Search city
  const searchCity = (event) => {
    event.preventDefault();

    if (!city.trim()) {
      setError("Enter a city name to search.");
      return;
    }

    loadWeather(city.trim());
    setCity("");
  };

  // Change temperature unit
  const changeUnit = (nextUnit) => {
    if (!weather || nextUnit === unit) {
      setUnit(nextUnit);
      return;
    }

    setUnit(nextUnit);
    loadWeather(weather.name, nextUnit);
  };

  // Detect current location
  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError("Location detection is not supported by this browser.");
      return;
    }

    if (!API_KEY) {
      setError("API key not found. Check your existing .env configuration.");
      return;
    }

    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const params = {
            lat: coords.latitude,
            lon: coords.longitude,
            appid: API_KEY,
            units: unit,
          };

          const [currentResponse, forecastResponse] = await Promise.all([
            axios.get(`${BASE_URL}/weather`, { params }),
            axios.get(`${BASE_URL}/forecast`, { params }),
          ]);

          setWeather(currentResponse.data);
          setForecast(forecastResponse.data.list || []);
          setLastUpdated(new Date());

          setRecent((previous) =>
            [
              currentResponse.data.name,
              ...previous.filter(
                (item) =>
                  item.toLowerCase() !==
                  currentResponse.data.name.toLowerCase()
              ),
            ].slice(0, 6)
          );
        } catch {
          setError("Could not retrieve weather for your location.");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setLoading(false);
        setError(
          "Location permission was denied or your location is unavailable."
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  // Add or remove favourite city
  const toggleFavorite = () => {
    if (!weather) return;

    const name = weather.name;

    const exists = favorites.some(
      (item) => item.toLowerCase() === name.toLowerCase()
    );

    setFavorites((previous) =>
      exists
        ? previous.filter(
            (item) => item.toLowerCase() !== name.toLowerCase()
          )
        : [...previous, name].slice(0, 10)
    );
  };

  const isFavorite =
    weather &&
    favorites.some(
      (item) => item.toLowerCase() === weather.name.toLowerCase()
    );

  // Next 8 forecast intervals
  const hourlyForecast = useMemo(
    () => forecast.slice(0, 8),
    [forecast]
  );

  // Group forecast data by local calendar day
  const dailyForecast = useMemo(() => {
    if (!weather || forecast.length === 0) return [];

    const groups = {};

    forecast.forEach((item) => {
      const key = localDateKey(item.dt, weather.timezone);

      if (!groups[key]) {
        groups[key] = [];
      }

      groups[key].push(item);
    });

    return Object.values(groups)
      .slice(0, 5)
      .map((items) => {
        const midday = items.reduce((best, item) =>
          Math.abs(new Date(item.dt * 1000).getUTCHours() - 12) <
          Math.abs(new Date(best.dt * 1000).getUTCHours() - 12)
            ? item
            : best
        );

        return {
          ...midday,
          min: Math.min(...items.map((item) => item.main.temp_min)),
          max: Math.max(...items.map((item) => item.main.temp_max)),
        };
      });
  }, [forecast, weather]);

  // Format sunrise and sunset
  const formatTime = (timestamp) => {
    if (!timestamp || !weather) return "--:--";

    return new Date((timestamp + weather.timezone) * 1000).toLocaleTimeString(
      "en-US",
      {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      }
    );
  };

  // Format forecast time
  const formatForecastTime = (timestamp) => {
    if (!weather) return "";

    return new Date((timestamp + weather.timezone) * 1000).toLocaleTimeString(
      "en-US",
      {
        hour: "numeric",
        hour12: true,
        timeZone: "UTC",
      }
    );
  };

  // Format weekday
  const formatDay = (timestamp) => {
    if (!weather) return "";

    return new Date((timestamp + weather.timezone) * 1000).toLocaleDateString(
      "en-US",
      {
        weekday: "short",
        timeZone: "UTC",
      }
    );
  };

  // Current date
  const formatDate = () =>
    new Date().toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  // Calculate hourly chart heights
  const temperatureBars = useMemo(() => {
    if (!hourlyForecast.length) return [];

    const values = hourlyForecast.map((item) => item.main.temp);
    const min = Math.min(...values);
    const max = Math.max(...values);

    return hourlyForecast.map((item) => ({
      ...item,
      height:
        max === min
          ? 55
          : 25 + ((item.main.temp - min) / (max - min)) * 75,
    }));
  }, [hourlyForecast]);

  // Weather icon
  const weatherIcon = (item, size = "") => (
    <img
      className={`weather-icon ${size}`}
      src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
      alt={item.weather[0].description}
    />
  );

  return (
    <div className="weather-container">
      <aside className="weather-sidebar">
        <div className="brand">
          <div className="brand-icon">W</div>
          <div>
            <h2>
              weatherly<span>.</span>
            </h2>
            <p>WEATHER INTELLIGENCE</p>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <a href="#dashboard" className="nav-item active">
            <span>◈</span> Dashboard
          </a>
          <a href="#forecast" className="nav-item">
            <span>☼</span> Forecast
          </a>
          <a href="#analytics" className="nav-item">
            <span>▥</span> Analytics
          </a>
          <a href="#saved" className="nav-item">
            <span>☆</span> Saved Locations
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-dot"></span>
            <div>
              <strong>Systems Online</strong>
              <small>Weather connection active</small>
            </div>
          </div>
          <p className="sidebar-version">WEATHERLY · VERSION 2.0</p>
        </div>
      </aside>

      <main className="weather-main-content" id="dashboard">
        <header className="dashboard-topbar">
          <div>
            <p className="eyebrow">YOUR PERSONAL WEATHER SPACE</p>
            <h1>
              Weather Dashboard<span>.</span>
            </h1>
            <p className="topbar-date">{formatDate()}</p>
          </div>

          <div className="topbar-actions">
            <div className="live-indicator">
              <span className="status-dot"></span> LIVE DATA
            </div>

            <div className="unit-toggle">
              <button
                className={unit === "metric" ? "selected" : ""}
                onClick={() => changeUnit("metric")}
              >
                °C
              </button>
              <button
                className={unit === "imperial" ? "selected" : ""}
                onClick={() => changeUnit("imperial")}
              >
                °F
              </button>
            </div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <h2>
              Explore the atmosphere<span>.</span>
            </h2>
            <p>Discover what's happening outside, wherever you are.</p>
          </div>
          <div className="welcome-decoration">✳</div>
        </section>

        <section className="weather-search-section">
          <form className="weather-search" onSubmit={searchCity}>
            <span className="search-icon">⌕</span>
            <input
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Search any city around the world..."
              aria-label="Search city"
            />
            <button type="submit" disabled={loading}>
              {loading ? "Loading..." : "Search Location"} <span>↗</span>
            </button>
          </form>

          <button
            className="location-button"
            onClick={detectLocation}
            disabled={loading}
          >
            ◎ Use my current location
          </button>
        </section>

        {error && (
          <div className="weather-error">
            <span>!</span>
            {error}
          </div>
        )}

        {loading && (
          <div className="weather-message">
            <div className="loader"></div>
            <p>Gathering atmospheric data...</p>
          </div>
        )}

        {!weather && !loading && (
          <section className="empty-state">
            <div className="empty-icon">☁</div>
            <h2>Your weather story starts here.</h2>
            <p>Search for a city or use your current location.</p>
            <span>LIVE WEATHER · FORECAST · INSIGHTS</span>
          </section>
        )}

        {weather && (
          <>
            <section className="weather-hero">
              <div className="hero-content">
                <div className="hero-location">
                  <span>⌖</span> NOW IN
                </div>

                <h2>{weather.name}</h2>
                <p className="hero-country">
                  {weather.sys.country} · Local weather conditions
                </p>

                <div className="hero-temperature">
                  <h1>
                    {Math.round(weather.main.temp)}
                    <sup>°</sup>
                  </h1>
                  <div className="hero-condition">
                    <p>{weather.weather[0].description}</p>
                    <span>
                      Feels like {Math.round(weather.main.feels_like)}
                      {temperatureUnit}
                    </span>
                  </div>
                </div>

                <div className="hero-range">
                  <span>↑ {Math.round(weather.main.temp_max)}° High</span>
                  <span>↓ {Math.round(weather.main.temp_min)}° Low</span>
                </div>
              </div>

              <div className="hero-weather-art">
                <div className="hero-orbit orbit-one"></div>
                <div className="hero-orbit orbit-two"></div>
                {weatherIcon(weather, "hero-icon")}
                <div className="art-caption">CURRENT CONDITIONS</div>
              </div>

              <button
                className={`favorite-button ${
                  isFavorite ? "is-favorite" : ""
                }`}
                onClick={toggleFavorite}
                aria-label="Toggle favourite"
              >
                {isFavorite ? "★ Saved" : "☆ Save"}
              </button>
            </section>

            <section className="section-heading">
              <div>
                <p className="eyebrow">ATMOSPHERIC BREAKDOWN</p>
                <h2>Weather insights</h2>
              </div>
              <span className="data-tag">LIVE METRICS</span>
            </section>

            <section className="weather-details" id="analytics">
              <div className="weather-card green-card">
                <div className="card-top">
                  <span className="metric-icon">◉</span>
                  <span className="metric-label">FEELS LIKE</span>
                </div>
                <h3>
                  {Math.round(weather.main.feels_like)}
                  <sup>{temperatureUnit}</sup>
                </h3>
                <p>Perceived temperature</p>
                <div className="card-accent"></div>
              </div>

              <div className="weather-card">
                <div className="card-top">
                  <span className="metric-icon">◌</span>
                  <span className="metric-label">HUMIDITY</span>
                </div>
                <h3>
                  {weather.main.humidity}
                  <sup>%</sup>
                </h3>
                <p>Moisture in the air</p>
                <div className="metric-track">
                  <div style={{ width: `${weather.main.humidity}%` }} />
                </div>
              </div>

              <div className="weather-card red-card">
                <div className="card-top">
                  <span className="metric-icon">〰</span>
                  <span className="metric-label">WIND SPEED</span>
                </div>
                <h3>
                  {weather.wind.speed.toFixed(1)}
                  <sup>{speedUnit}</sup>
                </h3>
                <p>Atmospheric movement</p>
                <div className="card-accent"></div>
              </div>

              <div className="weather-card">
                <div className="card-top">
                  <span className="metric-icon">◉</span>
                  <span className="metric-label">PRESSURE</span>
                </div>
                <h3>
                  {weather.main.pressure}
                  <sup>hPa</sup>
                </h3>
                <p>Atmospheric pressure</p>
                <div className="card-accent"></div>
              </div>

              <div className="weather-card">
                <div className="card-top">
                  <span className="metric-icon">◈</span>
                  <span className="metric-label">VISIBILITY</span>
                </div>
                <h3>
                  {weather.visibility !== undefined
                    ? (weather.visibility / 1000).toFixed(1)
                    : "--"}
                  <sup>km</sup>
                </h3>
                <p>Visual range</p>
                <div className="card-accent"></div>
              </div>

              <div className="weather-card">
                <div className="card-top">
                  <span className="metric-icon">☁</span>
                  <span className="metric-label">CLOUDINESS</span>
                </div>
                <h3>
                  {weather.clouds?.all ?? "--"}
                  <sup>%</sup>
                </h3>
                <p>Cloud coverage</p>
                <div className="metric-track">
                  <div
                    style={{ width: `${weather.clouds?.all ?? 0}%` }}
                  />
                </div>
              </div>
            </section>

            <section className="section-heading" id="forecast">
              <div>
                <p className="eyebrow">WHAT'S COMING NEXT</p>
                <h2>Weather forecast</h2>
              </div>
              <span className="data-tag">5-DAY OUTLOOK</span>
            </section>

            <section className="forecast-panel">
              {dailyForecast.map((day, index) => (
                <div className="daily-forecast" key={`${day.dt}-${index}`}>
                  <span className="forecast-day">
                    {index === 0 ? "Today" : formatDay(day.dt)}
                  </span>
                  {weatherIcon(day)}
                  <span className="forecast-description">
                    {day.weather[0].main}
                  </span>
                  <div className="forecast-temperatures">
                    <strong>{Math.round(day.max)}°</strong>
                    <span>{Math.round(day.min)}°</span>
                  </div>
                </div>
              ))}
            </section>

            <section className="section-heading">
              <div>
                <p className="eyebrow">UPCOMING CONDITIONS</p>
                <h2>Hourly forecast</h2>
              </div>
              <div className="forecast-tabs">
                <button
                  className={activeTab === "hourly" ? "selected" : ""}
                  onClick={() => setActiveTab("hourly")}
                >
                  Temperature
                </button>
                <button
                  className={activeTab === "rain" ? "selected" : ""}
                  onClick={() => setActiveTab("rain")}
                >
                  Rain chance
                </button>
              </div>
            </section>

            <section className="hourly-panel">
              <div className="hourly-chart">
                {temperatureBars.map((item, index) => {
                  const value =
                    activeTab === "hourly"
                      ? item.main.temp
                      : (item.pop || 0) * 100;

                  const barHeight =
                    activeTab === "hourly"
                      ? item.height
                      : Math.max(8, value);

                  return (
                    <div className="hourly-item" key={item.dt}>
                      <span className="hourly-value">
                        {activeTab === "hourly"
                          ? `${Math.round(value)}°`
                          : `${Math.round(value)}%`}
                      </span>

                      <div className="hourly-bar-area">
                        <div
                          className={`hourly-bar ${
                            activeTab === "rain" ? "rain-bar" : ""
                          }`}
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>

                      {weatherIcon(item, "hourly-icon")}

                      <span className="hourly-time">
                        {index === 0 ? "Now" : formatForecastTime(item.dt)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="section-heading">
              <div>
                <p className="eyebrow">THE DAILY CYCLE</p>
                <h2>Sunrise & sunset</h2>
              </div>
            </section>

            <section className="sun-section">
              <div className="sun-card">
                <div className="sun-symbol sunrise-symbol">↗</div>
                <div>
                  <p>SUNRISE</p>
                  <h3>{formatTime(weather.sys.sunrise)}</h3>
                </div>
              </div>

              <div className="sun-visual">
                <div className="sun-line"></div>
                <span>☀</span>
                <small>DAYLIGHT CYCLE</small>
              </div>

              <div className="sun-card sunset-card">
                <div className="sun-symbol sunset-symbol">↘</div>
                <div>
                  <p>SUNSET</p>
                  <h3>{formatTime(weather.sys.sunset)}</h3>
                </div>
              </div>
            </section>

            <section className="section-heading" id="saved">
              <div>
                <p className="eyebrow">YOUR PERSONAL COLLECTION</p>
                <h2>Saved locations</h2>
              </div>
            </section>

            <section className="saved-panel">
              {favorites.length === 0 ? (
                <p className="muted-message">
                  No saved locations yet. Use the ☆ Save button on a city's
                  weather card.
                </p>
              ) : (
                favorites.map((name) => (
                  <div className="saved-city" key={name}>
                    <button onClick={() => loadWeather(name)}>
                      {name}
                    </button>
                    <button
                      className="remove-saved"
                      onClick={() =>
                        setFavorites((previous) =>
                          previous.filter((item) => item !== name)
                        )
                      }
                      aria-label={`Remove ${name}`}
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </section>

            <section className="section-heading">
              <div>
                <p className="eyebrow">QUICK ACCESS</p>
                <h2>Recent searches</h2>
              </div>
            </section>

            <section className="recent-panel">
              {recent.length === 0 ? (
                <p className="muted-message">
                  Your recent searches will appear here.
                </p>
              ) : (
                recent.map((name) => (
                  <button
                    className="recent-city"
                    key={name}
                    onClick={() => loadWeather(name)}
                  >
                    ⌕ {name}
                  </button>
                ))
              )}
            </section>

            <footer className="weather-footer">
              <span>
                WEATHERLY<span className="footer-dot">.</span>
              </span>
              <p>Weather data powered by OpenWeatherMap</p>
              <p>
                {lastUpdated
                  ? `Updated ${lastUpdated.toLocaleTimeString()}`
                  : ""}
              </p>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}

export default Weather;
