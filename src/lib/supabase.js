'use client'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://fvasaukcspiktnnvaawg.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2YXNhdWtjc3Bpa3RubnZhYXdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc5Mjg1MTcsImV4cCI6MjA5MzUwNDUxN30.xyxW-FWopCOCo_7T7QKX9tHPIE4Oq-Ge5m75NlywvEE'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
export const today = () => new Date().toISOString().split('T')[0]
