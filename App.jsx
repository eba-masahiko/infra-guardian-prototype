import React, { useEffect, useState } from 'react'
import axios from 'axios'
import InfraMap from './components/InfraMap'
import InspectorUpload from './components/InspectorUpload'
import ReportGenerator from './components/ReportGenerator'
import AccessibilityMenu from './components/AccessibilityMenu'

export default function App(){
  const [incidents, setIncidents] = useState([])
  const [theme, setTheme] = useState('light')
  const [tts, setTts] = useState(false)
  const [vertical, setVertical] = useState(false)

  useEffect(()=>{ fetchIncidents() }, [])

  async function fetchIncidents(){
    const res = await axios.get('http://localhost:4000/api/incidents')
    setIncidents(res.data)
    if (tts && res.data.length){
      const top = res.data[0]
      const ut = new SpeechSynthesisUtterance(`最高優先度: ${top.asset_name}、スコア ${top.priority_score}`)
      speechSynthesis.cancel(); speechSynthesis.speak(ut)
    }
  }

  return (
    <div className={`app-root ${theme} ${vertical ? 'vertical' : ''}`}>
      <header className="app-header">
        <h1>Infra Guardian — Prototype</h1>
        <AccessibilityMenu theme={theme} setTheme={setTheme} tts={tts} setTts={setTts} vertical={vertical} setVertical={setVertical} />
      </header>
      <main className="app-main">
        <aside className="left-pane">
          <InspectorUpload onUploaded={fetchIncidents} />
          <ReportGenerator />
        </aside>
        <section className="map-pane">
          <InfraMap incidents={incidents} onRefresh={fetchIncidents} />
        </section>
      </main>
    </div>
  )
}
