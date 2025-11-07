import React, { useState } from 'react'
export default function ReportGenerator(){
  const [year, setYear] = useState(new Date().getFullYear())
  function download(){
    window.open(`http://localhost:4000/api/report/${year}`)
  }
  return (
    <div className="report-generator">
      <h3>年度報告書出力</h3>
      <input type="number" value={year} onChange={e=>setYear(e.target.value)} />
      <button onClick={download}>PDF ダウンロード</button>
    </div>
  )
}
