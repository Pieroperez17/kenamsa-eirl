import { useSyncExternalStore } from 'react'
import { getSnapshot, subscribe } from './catalogStore'
import { getLocation, subscribeLocation } from './routes'

/** Categorías y productos visibles para el visitante. */
export const usePublicCatalog = () => useSyncExternalStore(subscribe, getSnapshot)

export const useLocation = () => useSyncExternalStore(subscribeLocation, getLocation)
