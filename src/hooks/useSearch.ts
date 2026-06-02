import { useState, useEffect, useRef } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestIdRef = useRef(0)
  const mountedRef = useRef(true)

  useEffect(() => {
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(async () => {
      const requestId = ++requestIdRef.current

      setIsLoading(true)
      setError(null)

      try {
        const data = await searchItems(query)

        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setResults(data)
        }
      } catch (err) {
        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setError('Failed to fetch results')
          setResults([])
        }
      } finally {
        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setIsLoading(false)
        }
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
  }
}
