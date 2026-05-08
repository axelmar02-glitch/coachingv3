'use client'
import { useState } from 'react'
import { Card, CardTitle, StatGrid, StatCard, Grid2, ProgressBar, FullInput, Btn, Empty } from './UI'
import { supabase, today } from '@/lib/supabase'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

const MEALS = ['Breakfast','Lunch','Dinner','Snacks','Pre-Workout','Post-Workout']

export default function Nutrition({ foodLog, targets, userId, onRefresh, onToast }) {
  const [form, setForm] = useState({ name:'', cals:'', protein:'', carbs:'', fat:'', meal:'Breakfast' })
  const [loading, setLoading] = useState(false)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const totals = foodLog.reduce((a,f) => ({ cals:a.cals+f.cals, pro:a.pro+f.protein, carb:a.carb+f.carbs, fat:a.fat+f.fat }), { cals:0, pro:0, carb:0, fat:0 })

  const radarData = [
    { subject:'Calories', A: targets.cals ? Math.min(100, Math.round(totals.cals/targets.cals*100)) : 0 },
    { subject:'Protein', A: targets.protein ? Math.min(100, Math.round(totals.pro/targets.protein*100)) : 0 },
    { subject:'Carbs', A: targets.carbs ? Math.min(100, Math.round(totals.carb/targets.carbs*100)) : 0 },
    { subject:'Fat', A: targets.fat ? Math.min(100, Math.round(totals.fat/targets.fat*100)) : 0 },
  ]

  async function addFood() {
    if (!form.name) { onToast('Enter a food name'); return }
    setLoading(true)
    await supabase.from('food_log').insert({
      user_id:userId, date:today(), name:form.name,
      cals:parseFloat(form.cals)||0, protein:parseFloat(form.protein)||0,
      carbs:parseFloat(form.carbs)||0, fat:parseFloat(form.fat)||0, meal:form.meal
    })
    setForm({ name:'', cals:'', protein:'', carbs:'', fat:'', meal:'Breakfast' })
    onRefresh(); onToast('Food logged'); setLoading(false)
  }

  async function deleteFood(id) {
    await supabase.from('food_log').delete().eq('id', id)
    onRefresh()
  }

  async function importCSV(e) {
    const file = e.target.files[0]
    if (!file) return
    const text = await file.text()
    const lines = text.split('\n').filter(l=>l.trim())
    const headers = lines[0].split(',').map(h=>h.trim().toLowerCase().replace(/"/g,''))
    const rows = lines.slice(1).map(line => {
      const vals = line.split(',').map(v=>v.trim().replace(/"/g,''))
      return Object.fromEntries(headers.map((h,i)=>[h,vals[i]||'']))
    })
    const inserts = rows.filter(r=>r['food name']||r['name']).map(r => ({
      user_id:userId, date:today(),
      name: r['food name']||r['name']||'Unknown',
      cals: parseFloat(r['energy (kcal)']||r['calories']||r['kcal'])||0,
      protein: parseFloat(r['protein (g)']||r['protein'])||0,
      carbs: parseFloat(r['carbohydrates (g)']||r['carbs']||r['carbohydrates'])||0,
      fat: parseFloat(r['fat (g)']||r['fat'])||0,
      meal: 'Imported'
    }))
    if (inserts.length > 0) {
      await supabase.from('food_log').insert(inserts)
      onRefresh(); onToast(`Imported ${inserts.length} foods from Cronometer`)
    } else { onToast('No valid foods found in CSV') }
    e.target.value = ''
  }

  const byMeal = MEALS.reduce((a,m) => ({ ...a, [m]: foodLog.filter(f=>f.meal===m) }), {})
  const imported = foodLog.filter(f=>f.meal==='Imported')

  return (
    <div>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:28 }}>
        <div>
          <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:34, fontWeight:300, color:'var(--ink)' }}>Nutrition</div>
          <div style={{ fontSize:11, color:'var(--ink3)', marginTop:4 }}>Macro tracking & food log</div>
        </div>
        <div>
          <label style={{ display:'inline-block', padding:'7px 14px', border:'1px solid var(--border)', fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--ink2)', cursor:'pointer', borderRadius:1 }}>
            Import Cronometer CSV
            <input type="file" accept=".csv" onChange={importCSV} style={{ display:'none' }} />
          </label>
        </div>
      </div>

      <StatGrid>
        <StatCard label="Calories" value={Math.round(totals.cals)} unit={` / ${targets.cals}`} />
        <StatCard label="Protein" value={Math.round(totals.pro)} unit={`g / ${targets.protein}g`} />
        <StatCard label="Carbs" value={Math.round(totals.carb)} unit={`g / ${targets.carbs}g`} />
        <StatCard label="Fat" value={Math.round(totals.fat)} unit={`g / ${targets.fat}g`} />
      </StatGrid>

      <Grid2>
        <div>
          <Card>
            <CardTitle>Macro Distribution</CardTitle>
            <ProgressBar label="Calories" val={totals.cals} max={targets.cals} color="var(--barCals)" />
            <ProgressBar label="Protein" val={totals.pro} max={targets.protein} color="var(--barProtein)" />
            <ProgressBar label="Carbs" val={totals.carb} max={targets.carbs} color="var(--barCarbs)" />
            <ProgressBar label="Fat" val={totals.fat} max={targets.fat} color="var(--barFat)" />
          </Card>
          <Card>
            <CardTitle>Macro Radar</CardTitle>
            <ResponsiveContainer width="100%" height={160}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize:10, fill:'var(--ink3)' }} />
                <Radar name="%" dataKey="A" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.25} />
                <Tooltip contentStyle={{ background:'var(--card)', border:'1px solid var(--border)', fontSize:11 }} formatter={v=>`${v}%`} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </div>
        <Card>
          <CardTitle>Add Food</CardTitle>
          <FullInput label="Food name" placeholder="e.g. White Rice, Bagel..." value={form.name} onChange={set('name')} />
          <FullInput label="Calories" type="number" min="0" placeholder="0" value={form.cals} onChange={set('cals')} />
          <FullInput label="Protein (g)" type="number" min="0" placeholder="0" value={form.protein} onChange={set('protein')} />
          <FullInput label="Carbs (g)" type="number" min="0" placeholder="0" value={form.carbs} onChange={set('carbs')} />
          <FullInput label="Fat (g)" type="number" min="0" placeholder="0" value={form.fat} onChange={set('fat')} />
          <div style={{ display:'flex', gap:8, marginTop:4 }}>
            <select value={form.meal} onChange={set('meal')} style={{ flex:1, padding:'7px 10px', border:'1px solid var(--border)', borderRadius:1, fontSize:12, color:'var(--ink)', background:'var(--bg2)', outline:'none' }}>
              {MEALS.map(m=><option key={m}>{m}</option>)}
            </select>
            <Btn gold style={{ flex:1 }} onClick={addFood} disabled={loading}>Add Food</Btn>
          </div>
        </Card>
      </Grid2>

      <Card>
        <CardTitle>Food Log</CardTitle>
        {foodLog.length===0 && <Empty>No food logged today. Add food above or import from Cronometer.</Empty>}
        {[...MEALS,'Imported'].filter(m => (m==='Imported'?imported:byMeal[m])?.length>0).map(m => {
          const items = m==='Imported' ? imported : byMeal[m]
          return (
            <div key={m} style={{ marginBottom:16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                <span style={{ fontSize:9, letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--ink3)' }}>{m}</span>
                <span style={{ fontSize:11, color:'var(--ink3)' }}>{Math.round(items.reduce((a,f)=>a+f.cals,0))} kcal</span>
              </div>
              {items.map(f => (
                <div key={f.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom:'1px solid var(--bg3)' }}>
                  <div style={{ flex:1, fontSize:12, color:'var(--ink)' }}>{f.name}</div>
                  <div style={{ fontSize:10, color:'var(--ink3)', minWidth:110, textAlign:'right' }}>{f.protein}p / {f.carbs}c / {f.fat}f</div>
                  <div style={{ fontSize:12, fontWeight:500, minWidth:44, textAlign:'right', color:'var(--ink)' }}>{f.cals}</div>
                  <button onClick={()=>deleteFood(f.id)} style={{ background:'none', border:'none', color:'var(--ink3)', cursor:'pointer', fontSize:18, lineHeight:1 }}>×</button>
                </div>
              ))}
            </div>
          )
        })}
      </Card>
    </div>
  )
}
