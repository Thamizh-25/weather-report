# 🌦️ Weatherly 2.0 – Weather Intelligence Dashboard

A modern, responsive weather dashboard built with **React.js** and the **OpenWeatherMap API**. Weatherly provides real-time weather information, forecasts, atmospheric insights, and location-based weather updates through an elegant dashboard.

<p align="center">
  <strong>Discover the weather. Understand your atmosphere.</strong>
</p>

## 🚀 Live Demo

**[Visit Weatherly – Live Application](https://weather-report-opal.vercel.app/)**

## 📌 Project Overview

Weatherly is a weather intelligence dashboard designed to make weather information accessible and easy to understand. Users can search for cities worldwide, check current weather conditions, explore upcoming forecasts, and monitor important atmospheric metrics.

The application features a modern black and neon-green interface with responsive layouts for desktop and mobile devices.

## ✨ Features

- **Live Weather Updates** – View current temperature and weather conditions.
- **City Search** – Search for weather information in cities around the world.
- **Current Location** – Detect your location using browser geolocation.
- **Temperature Conversion** – Switch between Celsius and Fahrenheit.
- **Weather Insights** – View feels-like temperature, humidity, wind speed, pressure, visibility, and cloud coverage.
- **Five-Day Forecast** – Explore upcoming daily weather conditions.
- **Hourly Forecast** – View upcoming temperature and precipitation probability.
- **Weather Analytics** – Visualize forecast information through interactive-style charts.
- **Sunrise & Sunset** – Check local sunrise and sunset times.
- **Favourite Locations** – Save and manage frequently checked cities.
- **Recent Searches** – Quickly revisit previously searched locations.
- **Responsive Design** – Optimized for different screen sizes.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| Axios | API requests |
| OpenWeatherMap API | Weather information |
| Local Storage | Saved locations and recent searches |
| Git & GitHub | Version control |
| Vercel | Application deployment |

## 📂 Project Structure

```text
weather-report/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── Weather.js
│   │   └── Weather.css
│   │
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## ⚙️ Installation and Setup

Follow these steps to run Weatherly locally.

**1. Clone the repository**

```bash
git clone https://github.com/Thamizh-25/weather-report.git
```

**2. Navigate to the project folder**

```bash
cd weather-report
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure the API key**

Create a `.env` file in the project root directory and add:

```env
REACT_APP_WEATHER_API_KEY=your_openweathermap_api_key
```

Get an API key from [OpenWeatherMap](https://openweathermap.org/api).

**5. Start the application**

```bash
npm start
```

Open your browser and visit:

```text
http://localhost:3000
```

## 🌐 API Integration

Weatherly uses the OpenWeatherMap API to retrieve weather information.

The application integrates:

- Current Weather API – Retrieves current weather conditions.
- 5 Day / 3 Hour Forecast API – Provides upcoming forecast information.

API requests are handled using Axios.

## 🎨 UI Design

Weatherly uses a modern dark interface with a distinctive colour palette.

| Colour | Hex Code | Usage |
|---|---|---|
| Midnight Black | `#080B09` | Main background |
| Neon Green | `#00E676` | Primary accent |
| Crimson Red | `#FF334F` | Secondary accent |
| Charcoal | `#111713` | Dashboard cards |
| White | `#F4F7F4` | Main text |

## 🔒 Environment Variables

The API key is configured through the `.env` file.

**Important:** Never commit your `.env` file or expose your API key in public repositories. The `.gitignore` file should exclude environment files.

For production applications, consider routing API requests through a backend to avoid exposing API credentials in frontend code.

## 🚀 Deployment

Weatherly is deployed using Vercel.

**Live Application:**  
https://weather-report-opal.vercel.app/

## 👨‍💻 Developer

**Thamizh Selvan C**

- GitHub: [@Thamizh-25](https://github.com/Thamizh-25)
- Project Repository: [weather-report](https://github.com/Thamizh-25/weather-report)

## 📄 License

This project is developed for educational and portfolio purposes.

---

<p align="center">
  <strong>Weatherly 2.0 – Weather Intelligence Dashboard</strong><br/>
  Built with React.js ❤️
</p>
