
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'

function PollutionMap({ grid, hotspots, buses }) {
  const getColor = (value) => {
    if (value >= 60) return '#ff554f'
    if (value >= 40) return '#ffb347'
    if (value >= 20) return '#f4e45c'
    return '#75db9b'
  }

  return (
    <div className="map-wrapper">
      <MapContainer
        center={[12.935, 77.625]}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: '500px', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {grid.map((point, index) => (
          <CircleMarker
            key={`grid-${index}`}
            center={[Number(point.latitude), Number(point.longitude)]}
            radius={5}
            pathOptions={{
              color: getColor(Number(point.PM2_5)),
              fillColor: getColor(Number(point.PM2_5)),
              fillOpacity: 0.65
            }}
          >
            <Popup>
              <strong>Pollution grid point</strong>
              <br />
              PM2.5: {Number(point.PM2_5).toFixed(2)} µg/m³
              <br />
              PM10: {Number(point.PM10).toFixed(2)} µg/m³
            </Popup>
          </CircleMarker>
        ))}

        {hotspots.map((point, index) => (
          <CircleMarker
            key={`hotspot-${index}`}
            center={[Number(point.latitude), Number(point.longitude)]}
            radius={8}
            pathOptions={{
              color: '#ff554f',
              fillColor: '#ff554f',
              fillOpacity: 0.9,
              weight: 2
            }}
          >
            <Popup>
              <strong>Pollution hotspot</strong>
              <br />
              PM2.5: {Number(point.PM2_5).toFixed(2)} µg/m³
              <br />
              PM10: {Number(point.PM10).toFixed(2)} µg/m³
              <br />
              Level: {point.pollution_level}
            </Popup>
          </CircleMarker>
        ))}

        {buses.map((bus) => (
          <CircleMarker
            key={bus.bus_id}
            center={[Number(bus.latitude), Number(bus.longitude)]}
            radius={9}
            pathOptions={{
              color: '#ffffff',
              fillColor: '#55aaff',
              fillOpacity: 1,
              weight: 2
            }}
          >
            <Popup>
              <strong>{bus.bus_id}</strong>
              <br />
              PM2.5: {Number(bus.PM2_5).toFixed(2)} µg/m³
              <br />
              PM10: {Number(bus.PM10).toFixed(2)} µg/m³
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      <div className="map-legend">
        <span>🟢 Low pollution</span>
        <span>🟡 Moderate</span>
        <span>🟠 Elevated</span>
        <span>🔴 High / hotspots</span>
        <span>🔵 Bus sensors</span>
      </div>
    </div>
  )
}

export default PollutionMap
