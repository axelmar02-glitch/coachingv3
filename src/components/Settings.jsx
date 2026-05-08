'use client'
import { useState, useEffect } from 'react'
import { Card, Input, Btn, Divider, SectionTitle } from './UI'
import { supabase, today } from '@/lib/supabase'
import { useTheme } from '@/lib/theme'
import { THEMES } from '@/lib/theme'

const PHASES = ['Lean Bulk','Cut','Maintenance','Peak Week']

const COLOR_FIELDS = [
  { key:'bg', label:'Page Background' },
  { key:'sidebar', label:'Sidebar Background' },
  { key:'card', label:'Card Background' },
  { key:'ink', label:'Primary Text' },
  { key:'ink3', label:'Muted Text' },
  { key:'accent', label:'Accent / Gold' },
  { key:'border', label:'Border Color' },
  { key:'barCals', label:'Calorie Bar' },
  { key:'barProtein', label:'Protein Bar' },
  { key:'barCarbs', label:'Carb Bar' },
  { key:'barFat', label:'Fat Bar' },
]

export default function Settings({ profile, targets, userId, onRefresh, onToast }) {
  const { mode, setMode, theme, custom, setCustom } = useTheme()
  const [t, setT] = useState(targets)
  const [p, setP] = useState(profile)
  const [localCustom, setLocalCustom] = useState(custom)

  useEffect(() => { setT(targets); setP(profile) }, [targets, profile])

  const setTarget = k => e => setT(v => ({ ...v, [k]:parseInt(e.target.value)||0 }))
  const setProfile = k => e => setP(v => ({ ...v, [k]:e.target.value }))

  async function saveTargets() {
    await supabase.from('targets').update({ cals:t.cals, protein:t.protein, carbs:t.carbs, fat:t.fat }).eq('user_id', userId)
    onRefresh(); onToast('Targets saved')
  }

  async function saveProfile() {
    if (!p.name) { onToast('Enter a name'); return }
    await supabase.from('profiles').update({ name:p.name, phase:p.phase, theme_mode:mode, theme_custom:JSON.stringify(localCustom) }).eq('id', userId)
    onRefresh(); onToast('Profile saved')
  }

  function applyColor(key, value) {
    const updated = { ...localCustom, [key]: value }
    setLocalCustom(updated)
    setCustom(updated)
  }

  function applyPreset(presetMode) {
    setMode(presetMode)
    setLocalCustom({})
    setCustom({})
  }

  async function clearToday() {
    if (!window.confirm("Clear today's food log?")) return
    await supabase.from('food_log').delete().eq('user_id', userId).eq('date', today())
    onRefresh(); onToast('Food log cleared')
  }

  async function resetAll() {
    if (!window.confirm('Reset ALL data? This cannot be undone.')) return
    await Promise.all([
      supabase.from('food_log').delete().eq('user_id', userId),
      supabase.from('workouts').delete().eq('user_id', userId),
      supabase.from('habits').delete().eq('user_id', userId),
      supabase.from('metrics').delete().eq('user_id', userId),
    ])
    onRefresh(); onToast('All data reset')
  }

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:34, fontWeight:300, color:'var(--ink)' }}>Settings</div>
        <div style={{ fontSize:11, color:'var(--ink3)', marginTop:4 }}>Customize targets, profile & appearance</div>
      </div>

      <Card>
        <SectionTitle>Appearance</SectionTitle>
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:10 }}>Theme Presets</div>
          <div style={{ display:'flex', gap:10 }}>
            {['light','dark'].map(m => (
              <div key={m} onClick={()=>applyPreset(m)} style={{
                padding:'10px 20px', border:`1px solid ${mode===m&&Object.keys(localCustom).length===0?'var(--accent)':'var(--border)'}`,
                borderRadius:2, cursor:'pointer', userSelect:'none', fontSize:12,
                background:mode===m&&Object.keys(localCustom).length===0?'var(--accentLight)':'transparent',
                color:'var(--ink)', textTransform:'capitalize'
              }}>
                {m==='light'?'☀ Light':'◐ Dark'}
              </div>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:10 }}>Custom Colors</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {COLOR_FIELDS.map(({ key, label }) => (
              <div key={key} style={{ display:'flex', alignItems:'center', gap:10 }}>
                <input type="color" value={localCustom[key]||theme[key]||'#000000'} onChange={e=>applyColor(key, e.target.value)}
                  style={{ width:32, height:32, border:'1px solid var(--border)', borderRadius:2, cursor:'pointer', padding:2, background:'none' }} />
                <span style={{ fontSize:12, color:'var(--ink2)' }}>{label}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop:14, display:'flex', gap:8 }}>
            <Btn gold onClick={saveProfile}>Save Appearance</Btn>
            <Btn onClick={()=>{ setLocalCustom({}); setCustom({}) }}>Reset Colors</Btn>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Macro Targets</SectionTitle>
        <Input label="Calories" type="number" value={t.cals} onChange={setTarget('cals')} style={{ maxWidth:110 }} />
        <Input label="Protein" type="number" value={t.protein} onChange={setTarget('protein')} style={{ maxWidth:110 }} />
        <Input label="Carbs" type="number" value={t.carbs} onChange={setTarget('carbs')} style={{ maxWidth:110 }} />
        <Input label="Fat" type="number" value={t.fat} onChange={setTarget('fat')} style={{ maxWidth:110 }} />
        <Btn gold style={{ marginTop:8 }} onClick={saveTargets}>Save Targets</Btn>
      </Card>

      <Card>
        <SectionTitle>Profile</SectionTitle>
        <Input label="Name" value={p?.name||''} onChange={setProfile('name')} style={{ maxWidth:210 }} />
        <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:12 }}>
          <span style={{ fontSize:10, color:'var(--ink3)', minWidth:80 }}>Phase</span>
          <select value={p?.phase||'Lean Bulk'} onChange={setProfile('phase')} style={{ padding:'7px 10px', border:'1px solid var(--border)', borderRadius:1, fontSize:12, color:'var(--ink)', background:'var(--bg2)', outline:'none' }}>
            {PHASES.map(ph=><option key={ph}>{ph}</option>)}
          </select>
        </div>
        <Btn gold style={{ marginTop:8 }} onClick={saveProfile}>Save Profile</Btn>
      </Card>

      <Card>
        <SectionTitle>Data</SectionTitle>
        {[["Clear today's food log","Removes all meals for today only",clearToday],["Reset all data","Permanently deletes everything — cannot be undone",resetAll]].map(([label,sub,fn]) => (
          <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:'1px solid var(--bg3)' }}>
            <div>
              <div style={{ fontSize:13, color:'var(--ink)' }}>{label}</div>
              <div style={{ fontSize:10, color:'var(--ink3)', marginTop:2 }}>{sub}</div>
            </div>
            <Btn danger onClick={fn}>Clear</Btn>
          </div>
        ))}
      </Card>
    </div>
  )
}
