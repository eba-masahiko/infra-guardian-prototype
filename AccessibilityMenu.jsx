import React from 'react'
export default function AccessibilityMenu({ theme, setTheme, tts, setTts, vertical, setVertical }){
  return (
    <div className="accessibility-menu">
      <label>テーマ
        <select value={theme} onChange={e=>setTheme(e.target.value)}>
          <option value="light">ライト</option>
          <option value="dark">ダーク</option>
          <option value="sepia">セピア</option>
        </select>
      </label>
      <label>音声読み上げ
        <input type="checkbox" checked={tts} onChange={e=>setTts(e.target.checked)} />
      </label>
      <label>縦書き
        <input type="checkbox" checked={vertical} onChange={e=>setVertical(e.target.checked)} />
      </label>
    </div>
  )
}
