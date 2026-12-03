import { useSyncExternalStore } from 'react'
import { getStoreNow, getStoreStatus, type StoreNow } from '../lib/hours'

/** "Agora" no fuso da loja, atualizado a cada 30 s (status Aberto/Fechado, agendamento). */
let snapshot: StoreNow = getStoreNow()
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function subscribe(cb: () => void) {
  listeners.add(cb)
  if (!timer) {
    timer = setInterval(() => {
      const next = getStoreNow()
      if (next.minutes !== snapshot.minutes || next.day !== snapshot.day) {
        snapshot = next
        listeners.forEach((l) => l())
      }
    }, 30_000)
  }
  return () => {
    listeners.delete(cb)
    if (!listeners.size && timer) {
      clearInterval(timer)
      timer = undefined
    }
  }
}

export function useStoreNow(): StoreNow {
  return useSyncExternalStore(subscribe, () => snapshot)
}

export function useStoreStatus() {
  return getStoreStatus(useStoreNow())
}
