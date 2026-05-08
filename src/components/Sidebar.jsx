'use client'
import { useTheme } from '@/lib/theme'

const NAV = [
  { id:'dashboard', label:'Dashboard', section:'Overview' },
  { id:'nutrition', label:'Nutrition', section:'Daily' },
  { id:'workout', label:'Workout', section:'Daily' },
  { id:'habits', label:'Habits', section:'Daily' },
  { id:'metrics', label:'Body Metrics', section:'Progress' },
  { id:'settings', label:'Settings', section:'Config' },
]
const SECTIONS = ['Overview','Daily','Progress','Config']

export default function Sidebar({ profile, page, onNav, onLogout }) {
  const { mode, setMode } = useTheme()
  const initials = profile?.name ? profile.name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) : 'AX'
  const today = new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })

  return (
    <div style={{ background:'var(--sidebar)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', height:'100vh', position:'sticky', top:0, overflowY:'auto', width:220, flexShrink:0 }}>
      <div style={{ padding:'28px 24px 20px', borderBottom:'1px solid var(--border)' }}>
        <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:26, fontWeight:300, letterSpacing:'0.1em', color:'var(--ink)' }}>AXcoach</div>
        <div style={{ fontSize:9, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--ink3)', marginTop:2 }}>Personal Platform</div>
      </div>
      <div style={{ padding:'12px 24px', fontSize:10, color:'var(--ink3)', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span>{today}</span>
        <div onClick={()=>setMode(mode==='light'?'dark':'light')} style={{ cursor:'pointer', fontSize:14, userSelect:'none' }} title="Toggle theme">
          {mode==='light' ? '◐' : '◑'}
        </div>
      </div>
      <div style={{ flex:1 }}>
        {SECTIONS.map(section => {
          const items = NAV.filter(i=>i.section===section)
          return (
            <div key={section} style={{ padding:'14px 0' }}>
              <div style={{ fontSize:9, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--ink3)', padding:'0 24px 8px' }}>{section}</div>
              {items.map(item => (
                <div key={item.id} onClick={()=>onNav(item.id)} style={{
                  display:'flex', alignItems:'center', padding:'9px 24px', cursor:'pointer', fontSize:13,
                  color:page===item.id?'var(--ink)':'var(--ink2)',
                  background:page===item.id?'var(--accentLight)':'transparent',
                  borderLeft:page===item.id?'2px solid var(--accent)':'2px solid transparent',
                  userSelect:'none'
                }}>{item.label}</div>
              ))}
            </div>
          )
        })}
      </div>
      <div style={{ padding:'20px 24px', borderTop:'1px solid var(--border)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:30, height:30, borderRadius:'50%', background:'var(--accentLight)', border:'1px solid var(--accent2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:500, color:'var(--accent)', flexShrink:0 }}>{initials}</div>
          <div>
            <div style={{ fontSize:13, fontWeight:500, color:'var(--ink)' }}>{profile?.name?.split(' ')[0]||'Athlete'}</div>
            <div style={{ fontSize:10, color:'var(--ink3)' }}>{profile?.phase||'Lean Bulk'}</div>
          </div>
        </div>
        <button onClick={onLogout} style={{ marginTop:12, width:'100%', padding:7, border:'1px solid var(--border)', background:'transparent', fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--ink3)', cursor:'pointer', borderRadius:1 }}>
          Sign Out
        </button>
      </div>
    </div>
  )
}
