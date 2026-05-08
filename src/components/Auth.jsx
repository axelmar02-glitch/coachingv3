'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function Auth() {
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState({ text:'', ok:false })
  const [form, setForm] = useState({ name:'', email:'', password:'' })
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const inputStyle = { width:'100%', padding:'10px 12px', border:'1px solid var(--border)', borderRadius:1, fontSize:14, color:'var(--ink)', background:'var(--bg2)', outline:'none', marginBottom:16 }

  async function login() {
    if (!form.email || !form.password) { setMsg({ text:'Fill in all fields', ok:false }); return }
    setLoading(true); setMsg({ text:'', ok:false })
    const { error } = await supabase.auth.signInWithPassword({ email:form.email, password:form.password })
    if (error) setMsg({ text:error.message, ok:false })
    setLoading(false)
  }

  async function signup() {
    if (!form.name || !form.email || !form.password) { setMsg({ text:'Fill in all fields', ok:false }); return }
    if (form.password.length < 6) { setMsg({ text:'Password must be 6+ characters', ok:false }); return }
    setLoading(true); setMsg({ text:'', ok:false })
    const { data, error } = await supabase.auth.signUp({ email:form.email, password:form.password })
    if (error) { setMsg({ text:error.message, ok:false }); setLoading(false); return }
    if (data.user) {
      await supabase.from('profiles').upsert({ id:data.user.id, name:form.name, phase:'Lean Bulk', theme_mode:'light', theme_custom:'{}' })
      await supabase.from('targets').upsert({ user_id:data.user.id, cals:3200, protein:167, carbs:390, fat:105 })
    }
    setMsg({ text:'Account created! Signing you in...', ok:true })
    setLoading(false)
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'100vh', background:'var(--bg)', padding:'40px 20px' }}>
      <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:52, fontWeight:300, letterSpacing:'0.15em', color:'var(--ink)', marginBottom:4 }}>AX</div>
      <div style={{ fontSize:10, letterSpacing:'0.25em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:44 }}>Coaching Platform</div>
      <div style={{ background:'var(--card)', border:'1px solid var(--border)', padding:44, width:'100%', maxWidth:380 }}>
        <div style={{ display:'flex', borderBottom:'1px solid var(--border)', marginBottom:28 }}>
          {['login','signup'].map((t,i) => (
            <div key={t} onClick={()=>{setTab(t);setMsg({text:'',ok:false})}} style={{
              flex:1, paddingBottom:10, textAlign:'center', fontSize:11, letterSpacing:'0.1em', textTransform:'uppercase',
              color:tab===t?'var(--ink)':'var(--ink3)', cursor:'pointer', borderBottom:tab===t?'2px solid var(--ink)':'2px solid transparent', userSelect:'none'
            }}>{i===0?'Sign In':'Create Account'}</div>
          ))}
        </div>
        {tab === 'login' ? (
          <div>
            <label style={{ display:'block', fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:5 }}>Email</label>
            <input style={inputStyle} type="email" placeholder="you@email.com" value={form.email} onChange={set('email')} onKeyDown={e=>e.key==='Enter'&&login()} />
            <label style={{ display:'block', fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:5 }}>Password</label>
            <input style={inputStyle} type="password" placeholder="Password" value={form.password} onChange={set('password')} onKeyDown={e=>e.key==='Enter'&&login()} />
            <button onClick={login} disabled={loading} style={{ width:'100%', padding:12, background:'var(--ink)', color:'var(--bg)', border:'none', fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', cursor:'pointer', borderRadius:1 }}>
              {loading?'Signing in...':'Sign In'}
            </button>
          </div>
        ) : (
          <div>
            <label style={{ display:'block', fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:5 }}>Full Name</label>
            <input style={inputStyle} type="text" placeholder="Your name" value={form.name} onChange={set('name')} />
            <label style={{ display:'block', fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:5 }}>Email</label>
            <input style={inputStyle} type="email" placeholder="you@email.com" value={form.email} onChange={set('email')} />
            <label style={{ display:'block', fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:5 }}>Password</label>
            <input style={inputStyle} type="password" placeholder="Min 6 characters" value={form.password} onChange={set('password')} onKeyDown={e=>e.key==='Enter'&&signup()} />
            <button onClick={signup} disabled={loading} style={{ width:'100%', padding:12, background:'var(--ink)', color:'var(--bg)', border:'none', fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', cursor:'pointer', borderRadius:1 }}>
              {loading?'Creating...':'Create Account'}
            </button>
          </div>
        )}
        <div style={{ fontSize:12, color:msg.ok?'var(--success)':'var(--danger)', marginTop:10, textAlign:'center', minHeight:18 }}>{msg.text}</div>
      </div>
    </div>
  )
}
