'use client'
import { useState } from 'react'
import { Card, CardTitle, Grid2, ProgressBar, Btn, Empty } from './UI'
import { supabase, today } from '@/lib/supabase'

const DAYS = ['S','M','T','W','T','F','S']

export default function Habits({ habits, userId, onRefresh, onToast }) {
  const [newHabit, setNewHabit] = useState('')

  async function addHabit() {
    if (!newHabit) return
    await supabase.from('habits').insert({ user_id:userId, name:newHabit, streak:0, done:false, last_updated:today() })
    setNewHabit(''); onRefresh(); onToast('Habit added')
  }

  async function toggleHabit(h) {
    const done = !h.done
    const streak = done ? (h.streak||0)+1 : Math.max(0,(h.streak||1)-1)
    await supabase.from('habits').update({ done, streak, last_updated:today() }).eq('id', h.id)
    onRefresh()
  }

  async function deleteHabit(id) {
    await supabase.from('habits').delete().eq('id', id)
    onRefresh()
  }

  const done = habits.filter(h=>h.done).length
  const pct = habits.length ? Math.round(done/habits.length*100) : 0
  const todayIdx = new Date().getDay()

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:34, fontWeight:300, color:'var(--ink)' }}>Habits</div>
        <div style={{ fontSize:11, color:'var(--ink3)', marginTop:4 }}>Daily non-negotiables</div>
      </div>
      <Grid2>
        <Card>
          <CardTitle>Today's Checklist</CardTitle>
          {habits.length===0 && <Empty>No habits yet. Add one below.</Empty>}
          {habits.map(h => (
            <div key={h.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 0', borderBottom:'1px solid var(--bg3)' }}>
              <div onClick={()=>toggleHabit(h)} style={{
                width:20, height:20, border:'1px solid var(--border2)', borderRadius:2,
                display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0,
                background:h.done?'var(--ink)':'transparent', borderColor:h.done?'var(--ink)':'var(--border2)',
              }}>
                {h.done && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="var(--bg)" strokeWidth="1.5" strokeLinecap="round"/></svg>}
              </div>
              <span style={{ flex:1, fontSize:13, color:h.done?'var(--ink3)':'var(--ink)', textDecoration:h.done?'line-through':'none' }}>{h.name}</span>
              <span style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:18, color:'var(--accent)', minWidth:32, textAlign:'right' }}>{h.streak||0}</span>
              <button onClick={()=>deleteHabit(h.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--ink3)', fontSize:16, lineHeight:1 }}>×</button>
            </div>
          ))}
          <div style={{ display:'flex', gap:8, marginTop:14 }}>
            <input value={newHabit} onChange={e=>setNewHabit(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addHabit()} placeholder="Add a new habit..."
              style={{ flex:1, padding:'7px 10px', border:'1px solid var(--border)', borderRadius:1, fontSize:12, color:'var(--ink)', background:'var(--bg2)', outline:'none' }} />
            <Btn gold onClick={addHabit}>Add</Btn>
          </div>
        </Card>
        <div>
          <Card style={{ marginBottom:14 }}>
            <CardTitle>Week Overview</CardTitle>
            <div style={{ display:'flex', alignItems:'flex-end', gap:4, height:60, marginTop:10 }}>
              {DAYS.map((d,i) => {
                const isToday = i===todayIdx, isPast = i<todayIdx
                const h = isPast?70:isToday?pct:0
                return (
                  <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:5 }}>
                    <div style={{ flex:1, width:'100%', background:isToday?'var(--accent)':isPast?'var(--ink3)':'var(--bg3)', borderRadius:1, minHeight:Math.max(3,h*0.55) }} />
                    <div style={{ fontSize:9, color:'var(--ink3)' }}>{d}</div>
                  </div>
                )
              })}
            </div>
          </Card>
          <Card>
            <CardTitle>Completion Rate</CardTitle>
            <ProgressBar label="Today" val={done} max={habits.length||1} color="var(--ink)" />
            <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:38, marginTop:10, fontWeight:300, color:'var(--ink)' }}>
              {pct}<span style={{ fontSize:16, color:'var(--ink3)' }}>%</span>
            </div>
          </Card>
        </div>
      </Grid2>
    </div>
  )
}
