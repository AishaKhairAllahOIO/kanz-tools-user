import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react'

function readValue<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

function isUpdater<T>(
  value: SetStateAction<T>,
): value is (previous: T) => T {
  return typeof value === 'function'
}

export function useLocalStorageState<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  const [stored, setStored] = useState(() => ({
    key,
    value: readValue(key, initialValue),
  }))
  if (stored.key !== key) {
    setStored({ key, value: readValue(key, initialValue) })
  }
  const value = stored.key === key ? stored.value : readValue(key, initialValue)

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // storage unavailable or full: keep the in-memory value
    }
  }, [key, value])

  const setValue = useCallback<Dispatch<SetStateAction<T>>>((nextValue) => {
    setStored((current) => {
      const currentValue = current.key === key
        ? current.value
        : readValue(key, initialValue)
      const next = isUpdater(nextValue)
        ? nextValue(currentValue)
        : nextValue
      return { key, value: next }
    })
  }, [initialValue, key])

  return [value, setValue]
}