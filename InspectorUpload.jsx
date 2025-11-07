import React, { useState } from 'react'
import axios from 'axios'
export default function InspectorUpload({ onUploaded }){
  const [file, setFile] = useState(null)
  const [meta, setMeta] = useState({ asset_type:'bridge', asset_name:'', region:'', latitude:'', longitude:'', base_risk:40, pop_category:'medium', budget_category:'medium', inspector:'', note:'' })

  async function submit(e){
    e.preventDefault()
    const fd = new FormData()
    if (file) fd.append('payload', file)
    Object.keys(meta).forEach(k=>fd.append(k, meta[k]))
    await axios.post('http://localhost:4000/api/upload', fd)
    setFile(null)
    onUploaded && onUploaded()
  }

  return (
    <form onSubmit={submit} className="upload-form">
      <h3>点検データ送信</h3>
      <input placeholder="資産名" value={meta.asset_name} onChange={e=>setMeta({...meta, asset_name:e.target.value})} />
      <input placeholder="地域" value={meta.region} onChange={e=>setMeta({...meta, region:e.target.value})} />
      <input placeholder="緯度" value={meta.latitude} onChange={e=>setMeta({...meta, latitude:e.target.value})} />
      <input placeholder="経度" value={meta.longitude} onChange={e=>setMeta({...meta, longitude:e.target.value})} />
      <input type="number" placeholder="base_risk" value={meta.base_risk} onChange={e=>setMeta({...meta, base_risk:e.target.value})} />
      <select value={meta.pop_category} onChange={e=>setMeta({...meta, pop_category:e.target.value})}>
        <option value="small">小</option>
        <option value="medium">中</option>
        <option value="large">大</option>
      </select>
      <select value={meta.budget_category} onChange={e=>setMeta({...meta, budget_category:e.target.value})}>
        <option value="high">高</option>
        <option value="medium">中</option>
        <option value="low">低</option>
      </select>
      <input placeholder="検査者" value={meta.inspector} onChange={e=>setMeta({...meta, inspector:e.target.value})} />
      <textarea placeholder="備考" value={meta.note} onChange={e=>setMeta({...meta, note:e.target.value})} />
      <input type="file" onChange={e=>setFile(e.target.files[0])} />
      <button type="submit">送信</button>
    </form>
  )
}
