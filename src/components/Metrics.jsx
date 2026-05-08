'use client'
import { useState } from 'react'
import { Card, CardTitle, Grid2, Input, Btn, Divider, Empty } from './UI'
import { supabase, today } from '@/lib/supabase'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

export default function Metrics({ metrics, profile, userId, onRefresh, onToast }) {
  const last = metrics.length ? metrics[metrics.length-1] : {}
  const first = metrics.length ? metrics[0] : {}
  const [form, setForm] = useState({ weight:last.weight||'', bf:last.bf||'', chest:'', waist:'', arms:'', quads:'' })
  const set = k => e => setForm(f => ({ ...f, [k]:e.target.value }))

  async function logMetric() {
    if (!form.weight) { onToast('Enter your weight'); return }
    const entry = { user_id:userId, date:today(), weight:parseFloat(form.weight), bf:parseFloat(form.bf)||null, chest:parseFloat(form.chest)||null, waist:parseFloat(form.waist)||null, arms:parseFloat(form.arms)||null, quads:parseFloat(form.quads)||null }
    const existing = metrics.find(m=>m.date===today())
    if (existing) await supabase.from('metrics').update(entry).eq('id', existing.id)
    else await supabase.from('metrics').insert(entry)
    onRefresh(); onToast('Entry saved')
  }

  const gained = last.weight && first.weight ? (last.weight-first.weight).toFixed(1) : 0
  const delta = metrics.length>1 ? (last.weight-metrics[metrics.length-2].weight).toFixed(1) : null
  const chartData = metrics.slice(-30).map(m => ({ date:m.date?.slice(5)||'', weight:m.weight, bf:m.bf }))

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:34, fontWeight:300, color:'var(--ink)' }}>Body Metrics</div>
        <div style={{ fontSize:11, color:'var(--ink3)', marginTop:4 }}>Track weight, body fat & measurements</div>
      </div>
      <Grid2 style={{ marginBottom:0 }}>
        {[['Current Weight',last.weight||'--','lbs',delta?`${parseFloat(delta)>0?'+':''}${delta} from last`:null,parseFloat(delta)>=0],
          ['Body Fat',last.bf||'--','%',null,false]].map(([label,val,unit,d,up]) => (
          <div key={label} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:2, padding:20, marginBottom:14 }}>
            <div style={{ fontSize:9, letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:6 }}>{label}</div>
            <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:38, fontWeight:300, color:'var(--ink)' }}>
              {val} <span style={{ fontSize:16, color:'var(--ink3)' }}>{unit}</span>
            </div>
            {d && <div style={{ fontSize:11, marginTop:4, color:up?'var(--success)':'var(--danger)' }}>{d}</div>}
          </div>
        ))}
      </Grid2>
      <Card style={{ marginBottom:14 }}>
        <CardTitle>Weight History (30 days)</CardTitle>
        {chartData.length < 2 ? <Empty>Log at least 2 entries to see your chart.</Empty> : (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData} margin={{ top:5, right:10, left:-20, bottom:0 }}>
              <XAxis dataKey="date" tick={{ fontSize:9, fill:'var(--ink3)' }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize:9, fill:'var(--ink3)' }} domain={['dataMin - 1','dataMax + 1']} />
              <Tooltip contentStyle={{ background:'var(--card)', border:'1px solid var(--border)', fontSize:11, color:'var(--ink)' }} formatter={v=>`${v} lbs`} />
              <ReferenceLine y={160} stroke="var(--accent)" strokeDasharray="4 2" label={{ value:'Goal', fill:'var(--accent)', fontSize:10 }} />
              <Line type="monotone" dataKey="weight" stroke="var(--accent)" strokeWidth={2} dot={{ r:3, fill:'var(--accent)' }} activeDot={{ r:5 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>
      <Grid2>
        <Card>
          <CardTitle>Log Entry</CardTitle>
          <Input label="Weight (lbs)" type="number" step="0.1" placeholder="145.0" value={form.weight} onChange={set('weight')} />
          <Input label="Body Fat %" type="number" step="0.1" placeholder="10.5" value={form.bf} onChange={set('bf')} />
          <Divider />
          <CardTitle>Measurements (in)</CardTitle>
          <Input label="Chest" type="number" step="0.25" value={form.chest} onChange={set('chest')} />
          <Input label="Waist" type="number" step="0.25" value={form.waist} onChange={set('waist')} />
          <Input label="Arms" type="number" step="0.25" value={form.arms} onChange={set('arms')} />
          <Input label="Quads" type="number" step="0.25" value={form.quads} onChange={set('quads')} />
          <Btn gold full style={{ marginTop:8 }} onClick={logMetric}>Save Entry</Btn>
        </Card>
        <div>
          <Card style={{ marginBottom:14 }}>
            <CardTitle>Targets</CardTitle>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:4 }}>
              {[['Goal','160 lbs',last.weight?`${(160-last.weight).toFixed(1)} lbs to go`:''],
                ['Phase',profile?.phase||'Lean Bulk','+200–300 kcal surplus'],
                ['Gained',`${gained>0?'+':''}${gained} lbs`,'from start'],
                ['Entries',`${metrics.length}`,'total logged']].map(([label,val,sub]) => (
                <div key={label}>
                  <div style={{ fontSize:9, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:4 }}>{label}</div>
                  <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:20, color:'var(--ink)' }}>{val}</div>
                  <div style={{ fontSize:10, color:'var(--ink3)', marginTop:2 }}>{sub}</div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CardTitle>Recent Entries</CardTitle>
            {metrics.length===0 && <Empty>No entries yet.</Empty>}
            {metrics.slice(-6).reverse().map(m => (
              <div key={m.id} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid var(--bg3)', fontSize:11 }}>
                <span style={{ color:'var(--ink3)' }}>{m.date}</span>
                <span style={{ color:'var(--ink)' }}>{m.weight} lbs{m.bf?` · ${m.bf}%`:''}</span>
              </div>
            ))}
          </Card>
        </div>
      </Grid2>
    </div>
  )
}
