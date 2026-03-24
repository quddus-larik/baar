"use client"

import { useState, useEffect } from 'react'
import { supabase } from "@/lib/supabase/client"

export default function Page() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const { data, error } = await supabase.from('users').select('*')
        if (error) throw error
        setData(data || [])
      } catch (err) {
        setError(err.message)
        console.error('Supabase error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div>Loading users...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </>
  )
}
