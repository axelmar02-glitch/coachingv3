'use client'
import { useState } from 'react'

export function Card({ children, style }) {
  return (
    <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:2, padding:20, marginBottom:14, ...style }}>
      {children}
    </div>
  )
}

export function CardTitle({ children }) {
  return <div style={{ fontSize:10, letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:14 }}>{children}</div>
}

export function StatGrid({ children }) {
  return <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:24 }}>{children}</div>
}

export function StatCard({ label, value, unit, delta, deltaUp }) {
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:2, padding:'14px 16px' }}>
      <div style={{ fontSize:9, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:5 }}>{label}</div>
      <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:26, fontWeight:400, color:'var(--ink)' }}>
        {value}<span style={{ fontSize:11, color:'var(--ink3)' }}>{unit}</span>
      </div>
      {delta && <div style={{ fontSize:10, marginTop:3, color:deltaUp?'var(--success)':'var(--danger)' }}>{delta}</div>}
    </div>
  )
}

export function Grid2({ children, style }) {
  return <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, ...style }}>{children}</div>
}

export function ProgressBar({ label, val, max, color }) {
  const pct = max ? Math.min(100, Math.round(val / max * 100)) : 0
  return (
    <div style={{ marginBottom:12 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5, fontSize:11, color:'var(--ink2)' }}>
        <span>{label}</span>
        <span style={{ color:'var(--ink3)' }}>{Math.round(val)} / {max}</span>
      </div>
      <div style={{ background:'var(--bg3)', height:4, borderRadius:2, overflow:'hidden' }}>
        <div style={{ height:'100%', borderRadius:2, width:`${pct}%`, background:color, transition:'width .4s' }} />
      </div>
    </div>
  )
}

export function Input({ label, style, ...props }) {
  return (
    <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:12 }}>
      {label && <span style={{ fontSize:10, color:'var(--ink3)', minWidth:80 }}>{label}</span>}
      <input style={{ flex:1, padding:'7px 10px', border:'1px solid var(--border)', borderRadius:1, fontSize:12, color:'var(--ink)', background:'var(--bg2)', outline:'none', ...style }} {...props} />
    </div>
  )
}

export function FullInput({ label, style, ...props }) {
  return (
    <div style={{ marginBottom:12 }}>
      {label && <label style={{ display:'block', fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--ink3)', marginBottom:5 }}>{label}</label>}
      <input style={{ width:'100%', padding:'7px 10px', border:'1px solid var(--border)', borderRadius:1, fontSize:12, color:'var(--ink)', background:'var(--bg2)', outline:'none', ...style }} {...props} />
    </div>
  )
}

export function Btn({ children, gold, danger, full, style, ...props }) {
  return (
    <button style={{
      padding:'7px 16px',
      border:`1px solid ${danger?'var(--danger)':gold?'var(--accent)':'var(--border)'}`,
      background: gold ? 'var(--accent)' : 'transparent',
      color: gold ? '#fff' : danger ? 'var(--danger)' : 'var(--ink2)',
      fontSize:10, letterSpacing:'0.08em', textTransform:'uppercase', cursor:'pointer',
      borderRadius:1, width:full?'100%':'auto', ...style
    }} {...props}>{children}</button>
  )
}

export function Empty({ children }) {
  return <div style={{ textAlign:'center', padding:32, color:'var(--ink3)', fontSize:12 }}>{children}</div>
}

export function Toast({ msg }) {
  if (!msg) return null
  return (
    <div style={{ position:'fixed', bottom:24, right:24, background:'var(--ink)', color:'var(--bg)', padding:'10px 18px', fontSize:12, zIndex:9999, borderRadius:2, boxShadow:'0 4px 20px rgba(0,0,0,0.3)' }}>
      {msg}
    </div>
  )
}

export function Divider() {
  return <div style={{ height:1, background:'var(--border)', margin:'16px 0' }} />
}

export function PageHeader({ title, sub }) {
  return (
    <div style={{ marginBottom:28 }}>
      <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:34, fontWeight:300, color:'var(--ink)' }}>{title}</div>
      <div style={{ fontSize:11, color:'var(--ink3)', marginTop:4 }}>{sub}</div>
    </div>
  )
}

export function SectionTitle({ children }) {
  return (
    <div style={{ fontFamily:'Cormorant Garamond,Georgia,serif', fontSize:20, marginBottom:16, paddingBottom:10, borderBottom:'1px solid var(--border)', color:'var(--ink)' }}>
      {children}
    </div>
  )
}

export function WeekDots() {
  const today = new Date()
  const days = ['S','M','T','W','T','F','S']
  return (
    <div style={{ display:'flex', gap:6, marginTop:10 }}>
      {days.map((d,i) => {
        const isPast = i < today.getDay()
        const isToday = i === today.getDay()
        return (
          <div key={i} style={{
            width:26, height:26, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:9, fontWeight:500,
            background: isToday ? 'var(--accent)' : isPast ? 'var(--ink)' : 'var(--bg2)',
            color: (isToday || isPast) ? (isToday ? '#fff' : 'var(--bg)') : 'var(--ink3)',
            border: (!isToday && !isPast) ? '1px dashed var(--border)' : 'none'
          }}>{d}</div>
        )
      })}
    </div>
  )
}
