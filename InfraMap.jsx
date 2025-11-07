import React from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
export default function InfraMap({ incidents, onRefresh }){
  const center = [35.68, 139.76]
  return (
    <div className="infra-map">
      <MapContainer center={center} zoom={12} style={{ height: '60vh' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {incidents.map(i=> (
          <Marker key={i.id} position={[i.latitude || center[0], i.longitude || center[1]]}>
            <Popup>
              <strong>{i.asset_name}</strong><br />スコア: {i.priority_score}<br />ステータス: {i.status}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="incident-list">
        <h3>インシデント一覧</h3>
        <button onClick={onRefresh}>更新</button>
        {incidents.map(i=> (
          <div key={i.id} className="incident-card">
            <strong>{i.asset_name}</strong>
            <div>地域: {i.region}</div>
            <div>スコア: {i.priority_score}</div>
            <div>ステータス: {i.status}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
