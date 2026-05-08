'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase, today } from '@/lib/supabase'
import { ThemeProvider } from '@/lib/theme'
import Auth from './Auth'
import Sidebar from './Sidebar'
import Dashboard from './Dashboard'
import Nutrition from './Nutrition'
import Workout from './Workout'
import Habits from './Habits'
import Metrics from './Metrics'
import Settings from './Settings'
import { Toast } from './UI'

const DEFAULT_HABITS = [
  'Drink 1 gallon water',
  'Hit protein target',
  'Morning cardio / steps',
  'Sleep 7+ hours',
  'Take supplements',
]

function AppShell() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState('dashboard')
  const [toast, setToast] = useState('')
  const [data, setData] = useState({ profile:null, targets:{ cals:3200, protein:167, carbs:390, fat:105 }, foodLog:[], workout:[], habits:[], metrics:[], weekHistory:[] })

  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(''), 2500) }

  useEffect(() => {
    supabase.auth.getSession().then(({ data:{ session } }) => { setSession(session); setLoading(false) })
    const { data:{ subscription } } = supabase.auth.onAuthStateChange((_,session) => setSession(session))
    return () => subscription.unsubscribe()
  }, [])

  const fetchData = useCallback(async () => {
    if (!session?.user) return
    const uid = session.user.id
    const todayStr = today()

    const [profileRes, targetsRes, foodRes, workoutRes, habitsRes, metricsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).single(),
      supabase.from('targets').select('*').eq('user_id', uid).single(),
      supabase.from('food_log').select('*').eq('user_id', uid).eq('date', todayStr).order('created_at'),
      supabase.from('workouts').select('*').eq('user_id', uid).eq('date', todayStr).order('created_at'),
      supabase.from('habits').select('*').eq('user_id', uid).order('created_at'),
      supabase.from('metrics').select('*').eq('user_id', uid).order('date'),
    ])

    let habits = habitsRes.data || []
    if (habits.length === 0) {
      const { data:seeded } = await supabase.from('habits').insert(DEFAULT_HABITS.map(name => ({ user_id:uid, name, streak:0, done:false, last_updated:todayStr }))).select()
      habits = seeded || []
    }

    const stale = habits.filter(h => h.last_updated !== todayStr && h.done)
    if (stale.length > 0) {
      await Promise.all(stale.map(h => supabase.from('habits').update({ done:false, last_updated:todayStr }).eq('id', h.id)))
      habits = habits.map(h => stale.find(s=>s.id===h.id) ? { ...h, done:false } : h)
    }

    // Build week history for charts
    const weekDates = Array.from({ length:7 }, (_,i) => {
      const d = new Date(); d.setDate(d.getDate()-6+i); return d.toISOString().split('T')[0]
    })
    const { data:weekFood } = await supabase.from('food_log').select('date,cals').eq('user_id', uid).in('date', weekDates)
    const weekHistory = weekDates.map(date => ({
      date,
      cals: (weekFood||[]).filter(f=>f.date===date).reduce((a,f)=>a+f.cals,0)
    }))

    setData({
      profile: profileRes.data,
      targets: targetsRes.data || { cals:3200, protein:167, carbs:390, fat:105 },
      foodLog: foodRes.data || [],
      workout: workoutRes.data || [],
      habits,
      metrics: metricsRes.data || [],
      weekHistory,
    })
  }, [session])

  useEffect(() => { if (session) fetchData() }, [session, fetchData])

  async function logout() {
    await supabase.auth.signOut()
    setData({ profile:null, targets:{ cals:3200, protein:167, carbs:390, fat:105 }, foodLog:[], workout:[], habits:[], metrics:[], weekHistory:[] })
  }

  if (loading) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'var(--bg)' }}>
        <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:40, fontWeight:300, letterSpacing:'0.15em', color:'var(--ink3)' }}>AX</div>
      </div>
    )
  }

  if (!session) return <Auth />

  const uid = session.user.id
  const pp = { userId:uid, onRefresh:fetchData, onToast:showToast }

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)' }}>
      <Sidebar profile={data.profile} page={page} onNav={setPage} onLogout={logout} />
      <div style={{ flex:1, padding:'36px 44px', overflowY:'auto', minHeight:'100vh' }}>
        {page==='dashboard' && <Dashboard foodLog={data.foodLog} habits={data.habits} metrics={data.metrics} targets={data.targets} weekHistory={data.weekHistory} onNav={setPage} />}
        {page==='nutrition' && <Nutrition foodLog={data.foodLog} targets={data.targets} {...pp} />}
        {page==='workout' && <Workout workout={data.workout} {...pp} />}
        {page==='habits' && <Habits habits={data.habits} {...pp} />}
        {page==='metrics' && <Metrics metrics={data.metrics} profile={data.profile} {...pp} />}
        {page==='settings' && <Settings profile={data.profile} targets={data.targets} {...pp} />}
      </div>
      <Toast msg={toast} />
    </div>
  )
}

export default function ClientApp() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  )
}
