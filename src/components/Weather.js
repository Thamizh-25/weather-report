
import React, { useState } from "react";
import axios from "axios";
import "./Weather.css";

function Weather() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;

  const getWeather = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError("Please enter a city name.");
      setWeather(null);
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const API_URL = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city.trim())}&appid=${API_KEY}&units=metric`;

      const response = await axios.get(API_URL);

      setWeather(response.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError("City not found! Please enter a valid city name.");
      } else if (err.response?.status === 401) {
        setError("Invalid API key or API key not activated.");
      } else {
        setError("Unable to fetch weather data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="weather-container">
      <header className="weather-header">
        <h1>Weather<span>ly.</span></h1>
        <p>Your personal weather companion</p>
      </header>

      <section className="weather-search">
        <form onSubmit={getWeather}>
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </section>

      {loading && (
        <div className="weather-message">
          <div className="loader"></div>
          <p>Fetching weather information...</p>
        </div>
      )}

      {error && (
        <div className="weather-error">
          {error}
        </div>
      )}

      {weather && !loading && (
        <section className="weather-result">

          <div className="weather-location">
            <h2>{weather.name}, {weather.sys.country}</h2>
            <p>Current Weather Report</p>
          </div>

          <div className="weather-main">
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
              alt={weather.weather[0].description}
            />

            <div>
              <h1>{Math.round(weather.main.temp)}°C</h1>
              <p className="weather-description">
                {weather.weather[0].description}
              </p>
            </div>
          </div>

          <div className="weather-details">

            <div className="weather-card">
              <span>🌡️</span>
              <p>Feels Like</p>
              <h3>{Math.round(weather.main.feels_like)}°C</h3>
            </div>

            <div className="weather-card">
              <span>💧</span>
              <p>Humidity</p>
              <h3>{weather.main.humidity}%</h3>
            </div>

            <div className="weather-card">
              <span>💨</span>
              <p>Wind Speed</p>
              <h3>{weather.wind.speed} m/s</h3>
            </div>

            <div className="weather-card">
              <span>🌡️</span>
              <p>Pressure</p>
              <h3>{weather.main.pressure} hPa</h3>
            </div>

            <div className="weather-card">
              <span>🔺</span>
              <p>Maximum</p>
              <h3>{Math.round(weather.main.temp_max)}°C</h3>
            </div>

            <div className="weather-card">
              <span>🔻</span>
              <p>Minimum</p>
              <h3>{Math.round(weather.main.temp_min)}°C</h3>
            </div>

          </div>
        </section>
      )}

      <footer className="weather-footer">
        <p>Weatherly. | Powered by OpenWeatherMap</p>
      </footer>
    </main>
  );
}

export default Weather;
