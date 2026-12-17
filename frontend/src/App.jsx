
import { useEffect, useState } from 'react'
import './App.css'
import 'leaflet/dist/leaflet.css'
import PollutionMap from './PollutionMap'
import Analytics from './Analytics'

const API = 'https://aerovision-backend-jzs0.onrender.com'

function App() {
  const [pollution, setPollution] = useState(null)
  const [buses, setBuses] = useState([])
  const [hotspots, setHotspots] = useState([])
  const [roads, setRoads] = useState([])
  const [weather, setWeather] = useState([])
  const [grid, setGrid] = useState([])
  const [predictions, setPredictions] = useState([])
  const [predictionLoading, setPredictionLoading] = useState(true)
  const [predictionError, setPredictionError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function loadDashboard() {
      try {
        const endpoints = [
          'pollution',
          'buses',
          'hotspots',
          'roads',
          'weather',
          'pollution-grid'
        ]

        const results = await Promise.all(
          endpoints.map(async (endpoint) => {
            const response = await fetch(`${API}/api/${endpoint}`)
            if (!response.ok) {
              throw new Error(`Failed: ${endpoint}`)
            }
            return response.json()
          })
        )

        setPollution(results[0])
        setBuses(results[1])
        setHotspots(results[2])
        setRoads(results[3])
        setWeather(results[4])
        setGrid(results[5])
        setError(false)

      } catch (err) {
        console.error('Dashboard loading error:', err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])
useEffect(() => {
  async function loadPredictions() {
    try {
      const response = await fetch(`${API}/api/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      })

      if (!response.ok) {
        throw new Error('Prediction request failed')
      }

      const data = await response.json()

      setPredictions(data.predictions || [])
      setPredictionError(false)

    } catch (err) {
      console.error('Prediction error:', err)
      setPredictionError(true)
    } finally {
      setPredictionLoading(false)
    }
  }

  loadPredictions()
}, [])
  const currentWeather = weather[0]

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">A</div>
          <div>
            <h2>AEROVISION</h2>
            <span>ENVIRONMENTAL AI</span>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          <a href="#overview" className="nav-link active">â–¦ Overview</a>
          <a href="#map" className="nav-link">âŒ– Pollution map</a>
          <a href="#analytics" className="nav-link">â–¥ Analytics</a>
          <a href="#pollution" className="nav-link">â—‰ Pollution data</a>
          <a href="#buses" className="nav-link">âŒ– Bus monitoring</a>
          <a href="#roads" className="nav-link">â–¤ Road analysis</a>
          <a href="#weather" className="nav-link">â˜ Weather</a>
          <a
  href="#prediction"
  className="nav-link"
  onClick={(e) => {
    e.preventDefault()
    document.getElementById('prediction')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }}
>
  âŒ AI prediction
</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            Backend connection
            <strong>
              {error ? 'Offline' : loading ? 'Checking' : 'Connected'}
            </strong>
          </div>
          <p>AEROVISION-AI v1.0</p>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="eyebrow">
              ENVIRONMENTAL INTELLIGENCE PLATFORM
            </p>
            <h1>Pollution Dashboard</h1>
            <p className="subtitle">
              Monitor air quality, traffic and environmental conditions.
            </p>
          </div>

          <div className="topbar-right">
            <span className="live-indicator"></span>
            SIMULATED DATA
          </div>
        </header>

        {error && (
          <div className="error-banner">
            Unable to connect to Flask. Make sure your backend server
            is running at {API}.
          </div>
        )}

        {loading ? (
          <div className="loading">
            Loading environmental data...
          </div>
        ) : (
          <>

            {/* OVERVIEW */}
            {/* ANALYTICS CHARTS */}

<section id="analytics" className="section">
  <div className="section-heading">
    <div>
      <p className="eyebrow">DATA VISUALIZATION</p>
      <h2>Environmental analytics</h2>
    </div>
    <span className="data-tag">Dataset analysis</span>
  </div>

  <Analytics
  roads={roads}
  pollution={pollution}
  predictions={predictions}
/>
</section>

            <section id="overview" className="section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">AT A GLANCE</p>
                  <h2>Air quality overview</h2>
                </div>
                <span className="data-tag">Dataset overview</span>
              </div>

              <div className="metric-grid">
                <MetricCard
                  label="Average PM2.5"
                  value={pollution?.average_pm25}
                  unit="Âµg/mÂ³"
                  symbol="â—‰"
                />

                <MetricCard
                  label="Average PM10"
                  value={pollution?.average_pm10}
                  unit="Âµg/mÂ³"
                  symbol="â—ˆ"
                />

                <MetricCard
                  label="Average NOâ‚‚"
                  value={pollution?.average_no2}
                  unit="Âµg/mÂ³"
                  symbol="âŒ"
                />

                <MetricCard
                  label="Maximum PM2.5"
                  value={pollution?.maximum_pm25}
                  unit="Âµg/mÂ³"
                  symbol="â†—"
                />
              </div>
            </section>

            {/* INTERACTIVE MAP */}

            <section id="map" className="section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">
                    GEOSPATIAL INTELLIGENCE
                  </p>
                  <h2>Interactive pollution map</h2>
                </div>

                <span className="data-tag">
                  {grid.length} grid points
                </span>
              </div>

              <PollutionMap
                grid={grid}
                hotspots={hotspots}
                buses={buses}
              />
            </section>

            {/* POLLUTION HOTSPOTS */}

            <section id="pollution" className="section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">SPATIAL ANALYSIS</p>
                  <h2>Pollution hotspots</h2>
                </div>

                <span className="data-tag">
                  {hotspots.length} locations
                </span>
              </div>

              <div className="table-card">
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Location</th>
                        <th>PM2.5</th>
                        <th>PM10</th>
                        <th>NOâ‚‚</th>
                        <th>Pollution level</th>
                      </tr>
                    </thead>

                    <tbody>
                      {hotspots.slice(0, 8).map((item, index) => (
                        <tr key={index}>
                          <td>
                            {Number(item.latitude).toFixed(3)},
                            {' '}
                            {Number(item.longitude).toFixed(3)}
                          </td>

                          <td>{Number(item.PM2_5).toFixed(2)}</td>
                          <td>{Number(item.PM10).toFixed(2)}</td>
                          <td>{Number(item.NO2).toFixed(2)}</td>

                          <td>
                            <span className={`level ${String(item.pollution_level).toLowerCase()}`}>
                              {item.pollution_level}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* ROAD ANALYSIS */}

            <section id="roads" className="section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">TRAFFIC CORRELATION</p>
                  <h2>Road-wise pollution analysis</h2>
                </div>
              </div>

              <div className="road-grid">
                {roads.map((road, index) => (
                  <div className="road-card" key={index}>
                    <span className="road-type">
                      {road.road_type.replaceAll('_', ' ')}
                    </span>

                    <h3>
                      {Number(road.average_pm25).toFixed(2)}
                    </h3>

                    <p>Average PM2.5 (Âµg/mÂ³)</p>

                    <div className="traffic-row">
                      <span>Traffic intensity</span>
                      <strong>
                        {(Number(road.average_traffic) * 100).toFixed(0)}%
                      </strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(100, Number(road.average_traffic) * 100)}%`
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* BUS MONITORING */}

            <section id="buses" className="section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">MOBILE SENSOR NETWORK</p>
                  <h2>Bus monitoring</h2>
                </div>

                <span className="data-tag">
                  {buses.length} buses
                </span>
              </div>

              <div className="bus-grid">
                {buses.map((bus) => (
                  <div className="bus-card" key={bus.bus_id}>
                    <div className="bus-card-top">
                      <span className="bus-icon">â–£</span>
                      <span className="status-pill">
                        Available data
                      </span>
                    </div>

                    <h3>{bus.bus_id}</h3>

                    <p className="bus-location">
                      {Number(bus.latitude).toFixed(4)},
                      {' '}
                      {Number(bus.longitude).toFixed(4)}
                    </p>

                    <div className="bus-details">
                      <span>PM2.5</span>
                      <strong>
                        {Number(bus.PM2_5).toFixed(2)} Âµg/mÂ³
                      </strong>
                    </div>

                    <div className="bus-details">
                      <span>PM10</span>
                      <strong>
                        {Number(bus.PM10).toFixed(2)} Âµg/mÂ³
                      </strong>
                    </div>

                    <div className="bus-details">
                      <span>NOâ‚‚</span>
                      <strong>
                        {Number(bus.NO2).toFixed(2)} Âµg/mÂ³
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* WEATHER */}

            <section id="weather" className="section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">WEATHER CONDITIONS</p>
                  <h2>Environmental context</h2>
                </div>

                <span className="data-tag">
                  Forecast dataset
                </span>
              </div>

              {currentWeather && (
                <div className="weather-grid">
                  <MetricCard
                    label="Temperature"
                    value={currentWeather.temperature}
                    unit="Â°C"
                    symbol="â˜¼"
                  />

                  <MetricCard
                    label="Humidity"
                    value={currentWeather.humidity}
                    unit="%"
                    symbol="â—Œ"
                  />

                  <MetricCard
                    label="Wind speed"
                    value={currentWeather.wind_speed}
                    unit=""
                    symbol="â‰‹"
                  />

                  <MetricCard
                    label="Precipitation"
                    value={currentWeather.precipitation}
                    unit="mm"
                    symbol="â˜‚"
                  />
                </div>
              )}

              <p className="weather-note">
                Forecast timestamp: {currentWeather?.timestamp || 'Unavailable'}
              </p>
            </section>

            {/* AI PREDICTION */}

            <section id="prediction" className="section">
  <div className="section-heading">
    <div>
      <p className="eyebrow">MACHINE LEARNING</p>
      <h2>AI pollution prediction</h2>
      <p className="subtitle">
        Random Forest Â· One-hour-ahead PM2.5 estimates
      </p>
    </div>

    <span className="data-tag">EXPERIMENTAL MODEL</span>
  </div>

  {predictionLoading ? (
    <div className="loading">Generating predictions...</div>
  ) : predictionError ? (
    <div className="error-banner">
      Unable to load AI predictions. Check your Flask backend.
    </div>
  ) : (
    <div className="prediction-grid">
      {predictions.map((item) => (
        <div className="prediction-card" key={item.bus_id}>
          <span className="road-type">{item.bus_id}</span>

          <h3>
            {Number(item.predicted_pm25).toFixed(2)}
            <span> Âµg/mÂ³</span>
          </h3>

          <p>Predicted PM2.5</p>

          <div className="bus-details">
            <span>Current PM2.5</span>
            <strong>
              {Number(item.current_pm25).toFixed(2)} Âµg/mÂ³
            </strong>
          </div>

          <div className="bus-details">
            <span>Forecast change</span>
            <strong>
              {item.predicted_pm25 >= item.current_pm25 ? '+' : ''}
              {(item.predicted_pm25 - item.current_pm25).toFixed(2)}
            </strong>
          </div>

          <p className="weather-note">
            Forecast: {new Date(item.forecast_timestamp).toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  )}

  <p className="weather-note">
    Predictions are experimental estimates trained using simulated
    sensor data. They are not verified real-world forecasts.
  </p>
</section>

          </>
        )}

        <footer>
          <span>AEROVISION-AI</span>
          <span>
            Environmental data is simulated and forecast-based,
            not live sensor readings.
          </span>
        </footer>

      </main>
    </div>
  )
}

function MetricCard({ label, value, unit, symbol }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-symbol">{symbol}</span>
      </div>

      <div className="metric-value">
        {value == null ? '--' : Number(value).toFixed(2)}
        <span>{unit}</span>
      </div>
    </div>
  )
}

export default App
