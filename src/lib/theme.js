'use client'
import { createContext, useContext, useState, useEffect } from 'react'

export const THEMES = {
  light: {
    name: 'Light',
    bg: '#FAF9F6',
    bg2: '#F2F0EB',
    bg3: '#E8E5DC',
    sidebar: '#FFFFFF',
    card: '#FFFFFF',
    ink: '#1A1814',
    ink2: '#3D3A34',
    ink3: '#7A7570',
    accent: '#B8915A',
    accent2: '#D4A96A',
    accentLight: '#F5EDD9',
    border: '#E0DDD4',
    border2: '#C8C4B8',
    success: '#4A7C59',
    danger: '#8B3A3A',
    barCals: '#1A1814',
    barProtein: '#B8915A',
    barCarbs: '#7A9E7E',
    barFat: '#B07A7A',
  },
  dark: {
    name: 'Dark',
    bg: '#0F0F0F',
    bg2: '#1A1A1A',
    bg3: '#222222',
    sidebar: '#141414',
    card: '#141414',
    ink: '#E8E4DC',
    ink2: '#C4BFB8',
    ink3: '#5A5550',
    accent: '#B8915A',
    accent2: '#D4A96A',
    accentLight: '#2A2018',
    border: '#2A2A2A',
    border2: '#3A3A3A',
    success: '#5A9E6A',
    danger: '#B05A5A',
    barCals: '#B8915A',
    barProtein: '#8A7ABE',
    barCarbs: '#6A9E7A',
    barFat: '#BE7A7A',
  }
}

const ThemeContext = createContext(null)

export function ThemeProvider({ children, initialCustom }) {
  const [mode, setMode] = useState('light')
  const [custom, setCustom] = useState(initialCustom || {})

  const theme = { ...THEMES[mode], ...custom }

  useEffect(() => {
    const root = document.documentElement
    Object.entries(theme).forEach(([k, v]) => {
      root.style.setProperty(`--${k}`, v)
    })
    root.style.setProperty('--mode', mode)
  }, [mode, custom])

  return (
    <ThemeContext.Provider value={{ mode, setMode, theme, custom, setCustom }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
