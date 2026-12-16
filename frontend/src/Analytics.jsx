
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line
} from 'recharts'

function Analytics({ roads, pollution, predictions }) {
  const roadData = roads.map((road) => ({
    name: road.road_type.replaceAll('_', ' '),
    PM2_5: Number(road.average_pm25),
    Traffic: Number(road.average_traffic) * 100
  }))

  const pollutionData = [
    {
      pollutant: 'PM2.5',
      value: pollution?.average_pm25 || 0
    },
    {
      pollutant: 'PM10',
      value: pollution?.average_pm10 || 0
    },
    {
      pollutant: 'NO2',
      value: pollution?.average_no2 || 0
    }
  ]

  const predictionData = (predictions || []).map((item) => ({
    bus: item.bus_id,
    Current: Number(item.current_pm25),
    Predicted: Number(item.predicted_pm25)
  }))

  return (
    <div className="analytics-grid">

      <div className="chart-card">
        <h3>Pollutant comparison</h3>
        <p>Average pollutant concentrations</p>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={pollutionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#30434a" />
            <XAxis dataKey="pollutant" stroke="#91a5a9" />
            <YAxis stroke="#91a5a9" />
            <Tooltip />
            <Bar dataKey="value" fill="#b8ed70" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card">
        <h3>Traffic vs PM2.5</h3>
        <p>Comparison across road categories</p>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={roadData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#30434a" />
            <XAxis dataKey="name" stroke="#91a5a9" />
            <YAxis yAxisId="left" stroke="#91a5a9" />
            <YAxis yAxisId="right" orientation="right" stroke="#91a5a9" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="PM2_5"
              stroke="#b8ed70"
              strokeWidth={3}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="Traffic"
              stroke="#55aaff"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card">
        <h3>AI prediction comparison</h3>
        <p>Current vs one-hour-ahead predicted PM2.5</p>

        {predictionData.length === 0 ? (
          <p>Waiting for AI predictions...</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={predictionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#30434a" />
              <XAxis dataKey="bus" stroke="#91a5a9" />
              <YAxis stroke="#91a5a9" />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="Current"
                fill="#55aaff"
                radius={[5, 5, 0, 0]}
              />
              <Bar
                dataKey="Predicted"
                fill="#b8ed70"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

    </div>
  )
}

export default Analytics
