'use client'
import { useState } from 'react'
import { Btn, Empty } from './UI'
import { supabase, today } from '@/lib/supabase'

export default function Workout({ workout, userId, onRefresh, onToast }) {
  const [name, setName] = useState('')
  const [sets, setSets] = useState(3)

  async function addExercise() {
    if (!name) { onToast('Enter exercise name'); return }
    const setArr = Array.from({ length:sets }, (_,i) => ({ set:i+1, weight:'', reps:'', done:false }))
    await supabase.from('workouts').insert({ user_id:userId, date:today(), name, sets:setArr })
    setName(''); onRefresh(); onToast('Exercise added')
  }

  async function deleteExercise(id) {
    await supabase.from('workouts').delete().eq('id', id)
    onRefresh()
  }

  async function updateSet(ex, si, field, val) {
    const newSets = ex.sets.map((s,i) => i===si ? { ...s, [field]:val } : s)
    await supabase.from('workouts').update({ sets:newSets }).eq('id', ex.id)
  }

  const inpStyle = { width:'100%', padding:'4px 7px', border:'1px solid var(--border)', borderRadius:1, fontSize:12, background:'var(--bg2)', textAlign:'center', outline:'none', color:'var(--ink)' }

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:34, fontWeight:300, color:'var(--ink)' }}>Workout</div>
        <div style={{ fontSize:11, color:'var(--ink3)', marginTop:4 }}>Log sets, reps & weight</div>
      </div>
      <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
        <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addExercise()} placeholder="Exercise name (e.g. Hack Squat)"
          style={{ flex:1, maxWidth:280, padding:'7px 10px', border:'1px solid var(--border)', borderRadius:1, fontSize:12, color:'var(--ink)', background:'var(--bg2)', outline:'none' }} />
        <input type="number" min="1" max="10" value={sets} onChange={e=>setSets(parseInt(e.target.value)||3)}
          style={{ width:70, padding:'7px 10px', border:'1px solid var(--border)', borderRadius:1, fontSize:12, color:'var(--ink)', background:'var(--bg2)', outline:'none', textAlign:'center' }} />
        <Btn gold onClick={addExercise}>Add Exercise</Btn>
        <Btn danger style={{ marginLeft:'auto' }} onClick={async()=>{ if(window.confirm('Clear today\'s workout?')){ await supabase.from('workouts').delete().eq('user_id',userId).eq('date',today()); onRefresh() }}}>Clear Day</Btn>
      </div>
      {workout.length===0 && <Empty>No exercises yet. Add one above.</Empty>}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        {workout.map(ex => (
          <div key={ex.id} style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:2, padding:16 }}>
            <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:17, marginBottom:10, display:'flex', justifyContent:'space-between', alignItems:'center', color:'var(--ink)' }}>
              <span>{ex.name}</span>
              <button onClick={()=>deleteExercise(ex.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--ink3)', fontSize:16 }}>×</button>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'24px 1fr 1fr 20px', gap:6, marginBottom:4 }}>
              {['SET','WEIGHT','REPS',''].map((h,i) => <span key={i} style={{ fontSize:9, color:'var(--ink3)', textAlign:i>0&&i<3?'center':'left', letterSpacing:'0.08em', textTransform:'uppercase' }}>{h}</span>)}
            </div>
            {ex.sets.map((s,si) => (
              <div key={si} style={{ display:'grid', gridTemplateColumns:'24px 1fr 1fr 20px', gap:6, alignItems:'center', padding:'5px 0', borderBottom:'1px solid var(--bg3)' }}>
                <span style={{ fontSize:9, color:'var(--ink3)' }}>S{s.set}</span>
                <input type="number" defaultValue={s.weight} placeholder="lbs" onChange={e=>updateSet(ex,si,'weight',e.target.value)} style={inpStyle} />
                <input type="number" defaultValue={s.reps} placeholder="reps" onChange={e=>updateSet(ex,si,'reps',e.target.value)} style={inpStyle} />
                <input type="checkbox" defaultChecked={s.done} onChange={e=>updateSet(ex,si,'done',e.target.checked)} style={{ cursor:'pointer', accentColor:'var(--accent)', width:16, height:16 }} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
