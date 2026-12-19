import { useState } from 'react'
import type { VerseId } from '../domain/contracts'
import { isVerseId } from '../domain/verses'

const storageKey = 'thiruvoice:saved-verses'

function loadSaved(): { ids: VerseId[]; storageAvailable: boolean } {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    const ids = Array.isArray(stored) ? [...new Set(stored.filter(isVerseId))] : []
    return { ids, storageAvailable: true }
  } catch {
    return { ids: [], storageAvailable: false }
  }
}

export function useSaved() {
  const [saved, setSaved] = useState(loadSaved)

  function toggle(id: VerseId) {
    const ids = saved.ids.includes(id) ? saved.ids.filter((item) => item !== id) : [...saved.ids, id]
    try {
      if (ids.length) localStorage.setItem(storageKey, JSON.stringify(ids))
      else localStorage.removeItem(storageKey)
      setSaved({ ids, storageAvailable: true })
    } catch {
      setSaved({ ids, storageAvailable: false })
    }
  }

  return { ...saved, toggle }
}
