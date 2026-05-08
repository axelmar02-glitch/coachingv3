'use client'
import { useState } from 'react'
import { Card, CardTitle, StatCard, StatGrid, Grid2, ProgressBar, WeekDots, Empty, Btn } from './UI'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const ALL_WIDGETS = [
  { id:'week', label:'This Week' },
  { id:'macros', label:'Macro Progress' },
  { id:'cals_chart', label:'Calorie Chart' },
  { id:'macro_pie', label:'Macro Breakdown' },
  { id:'habits_mini', label:'Today\'s Habits' },
  { id:'quick_log', label:'Quick Log' },
]

export default function Dashboard({ foodLog, habits, metrics, targets, onNav, weekHistory }) {
  const [hidden, setHidden] = useState([])
  const [editing, setEditing] = useState(false)
  const today = new Date()
  const hr = today.getHours()
  const totals = foodLog.reduce((a,f) => ({ cals:a.cals+f.cals, pro:a.pro+f.protein, carb:a.carb+f.carbs, fat:a.fat+f.fat }), { cals:0, pro:0, carb:0, fat:0 })
  const lastMetric = metrics[metrics.length-1]
  const doneHabits = habits.filter(h=>h.done).length
  const rem = Math.round(targets.cals - totals.cals)

  const visible = ALL_WIDGETS.filter(w => !hidden.includes(w.id))
  const toggle = id => setHidden(h => h.includes(id) ? h.filter(x=>x!==id) : [...h, id])

  const pieData = [
    { name:'Protein', value:Math.round(totals.pro*4), color:'var(--barProtein)' },
    { name:'Carbs', value:Math.round(totals.carb*4), color:'var(--barCarbs)' },
    { name:'Fat', value:Math.round(totals.fat*9), color:'var(--barFat)' },
  ]

  const calChartData = (weekHistory||[]).slice(-7).map(d => ({ date:d.date?.slice(5)||'', cals:d.cals||0 }))

  const show = id => !hidden.includes(id)

  return (
    <div>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:28 }}>
        <div>
          <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:34, fontWeight:300, color:'var(--ink)' }}>
            {hr<12?'Good morning.':hr<17?'Good afternoon.':'Good evening.'}
          </div>
          <div style={{ fontSize:11, color:'var(--ink3)', marginTop:4 }}>Here's your overview for today.</div>
        </div>
        <Btn onClick={()=>setEditing(e=>!e)} style={{ marginTop:6 }}>
          {editing ? 'Done' : 'Edit Widgets'}
        </Btn>
      </div>

      {editing && (
        <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:2, padding:16, marginBottom:20 }}>
          <div style={{ fontSize:10, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:12 }}>Toggle Widgets</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {ALL_WIDGETS.map(w => (
              <div key={w.id} onClick={()=>toggle(w.id)} style={{
                padding:'5px 12px', border:'1px solid var(--border)', borderRadius:20, fontSize:11, cursor:'pointer', userSelect:'none',
                background:hidden.includes(w.id)?'transparent':'var(--ink)', color:hidden.includes(w.id)?'var(--ink3)':'var(--bg)'
              }}>{w.label}</div>
            ))}
          </div>
        </div>
      )}

      <StatGrid>
        <StatCard label="Calories" value={Math.round(totals.cals)} unit=" kcal"
          delta={rem>=0?`${rem} remaining`:`${Math.abs(rem)} over`} deltaUp={rem>=0} />
        <StatCard label="Protein" value={Math.round(totals.pro)} unit="g" />
        <StatCard label="Weight" value={lastMetric?.weight||'--'} unit=" lbs" />
        <StatCard label="Habits" value={doneHabits} unit={` / ${habits.length}`} />
      </StatGrid>

      <Grid2>
        <div>
          {show('week') && (
            <Card>
              <CardTitle>This Week</CardTitle>
              <WeekDots />
            </Card>
          )}
          {show('macros') && (
            <Card>
              <CardTitle>Macro Progress</CardTitle>
              <ProgressBar label="Calories" val={totals.cals} max={targets.cals} color="var(--barCals)" />
              <ProgressBar label="Protein" val={totals.pro} max={targets.protein} color="var(--barProtein)" />
              <ProgressBar label="Carbs" val={totals.carb} max={targets.carbs} color="var(--barCarbs)" />
              <ProgressBar label="Fat" val={totals.fat} max={targets.fat} color="var(--barFat)" />
            </Card>
          )}
          {show('cals_chart') && calChartData.length > 0 && (
            <Card>
              <CardTitle>7-Day Calories</CardTitle>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={calChartData} margin={{ top:0, right:0, left:-20, bottom:0 }}>
                  <XAxis dataKey="date" tick={{ fontSize:9, fill:'var(--ink3)' }} />
                  <YAxis tick={{ fontSize:9, fill:'var(--ink3)' }} />
                  <Tooltip contentStyle={{ background:'var(--card)', border:'1px solid var(--border)', fontSize:11 }} />
                  <Bar dataKey="cals" fill="var(--barCals)" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
          {show('macro_pie') && totals.cals > 0 && (
            <Card>
              <CardTitle>Macro Breakdown</CardTitle>
              <div style={{ display:'flex', alignItems:'center', gap:16 }}>
                <ResponsiveContainer width={100} height={100}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={28} outerRadius={44} dataKey="value" strokeWidth={0}>
                      {pieData.map((entry,i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div>
                  {pieData.map(d => (
                    <div key={d.name} style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4 }}>
                      <div style={{ width:8, height:8, borderRadius:2, background:d.color, flexShrink:0 }} />
                      <span style={{ fontSize:11, color:'var(--ink2)' }}>{d.name}</span>
                      <span style={{ fontSize:11, color:'var(--ink3)' }}>{d.value} kcal</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
        <div>
          {show('habits_mini') && (
            <Card style={{ marginBottom:14 }}>
              <CardTitle>Today's Habits</CardTitle>
              {habits.length===0 && <Empty>No habits added yet.</Empty>}
              {habits.slice(0,6).map(h => (
                <div key={h.id} style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 0', borderBottom:'1px solid var(--bg3)' }}>
                  <div style={{ width:13, height:13, borderRadius:2, flexShrink:0, background:h.done?'var(--ink)':'transparent', border:`1px solid ${h.done?'var(--ink)':'var(--border2)'}` }} />
                  <span style={{ fontSize:11, textDecoration:h.done?'line-through':'none', color:h.done?'var(--ink3)':'var(--ink)' }}>{h.name}</span>
                </div>
              ))}
            </Card>
          )}
          {show('quick_log') && (
            <Card>
              <CardTitle>Quick Log</CardTitle>
              <div style={{ display:'flex', flexDirection:'column', gap:8, marginTop:2 }}>
                {[['+ Log Meal','nutrition',true],['+ Log Workout','workout',false],['+ Log Weight','metrics',false]].map(([label,pg,gold]) => (
                  <Btn key={pg} gold={gold} full onClick={()=>onNav(pg)}>{label}</Btn>
                ))}
              </div>
            </Card>
          )}
          {show('metrics') && metrics.length > 1 && (
            <Card>
              <CardTitle>Weight Trend</CardTitle>
              <ResponsiveContainer width="100%" height={100}>
                <LineChart data={metrics.slice(-10)} margin={{ top:0, right:0, left:-20, bottom:0 }}>
                  <XAxis dataKey="date" tick={{ fontSize:8, fill:'var(--ink3)' }} tickFormatter={d=>d?.slice(5)} />
                  <YAxis tick={{ fontSize:8, fill:'var(--ink3)' }} domain={['dataMin - 1', 'dataMax + 1']} />
                  <Tooltip contentStyle={{ background:'var(--card)', border:'1px solid var(--border)', fontSize:11 }} />
                  <Line type="monotone" dataKey="weight" stroke="var(--accent)" strokeWidth={2} dot={{ r:3, fill:'var(--accent)' }} />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          )}
        </div>
      </Grid2>
    </div>
  )
}
