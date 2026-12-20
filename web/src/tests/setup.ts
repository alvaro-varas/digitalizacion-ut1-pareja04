import '@testing-library/jest-dom/vitest'

if (typeof window !== 'undefined') {
  if (!window.scrollTo) {
    window.scrollTo = () => {}
  }

  if (!window.matchMedia) {
    const mediaState = new Map<string, { matches: boolean; listeners: Set<(event: MediaQueryListEvent) => void> }>()

    window.matchMedia = (query: string) => {
      if (!mediaState.has(query)) {
        mediaState.set(query, { matches: false, listeners: new Set() })
      }
      const state = mediaState.get(query)!

      return {
        get matches() {
          return state.matches
        },
        media: query,
        onchange: null,
        addListener: (cb: (event: MediaQueryListEvent) => void) => {
          state.listeners.add(cb)
        },
        removeListener: (cb: (event: MediaQueryListEvent) => void) => {
          state.listeners.delete(cb)
        },
        addEventListener: (_type: string, cb: EventListenerOrEventListenerObject) => {
          if (typeof cb === 'function') {
            state.listeners.add(cb as (event: MediaQueryListEvent) => void)
          }
        },
        removeEventListener: (_type: string, cb: EventListenerOrEventListenerObject) => {
          if (typeof cb === 'function') {
            state.listeners.delete(cb as (event: MediaQueryListEvent) => void)
          }
        },
        dispatchEvent: (event: Event) => {
          if ('matches' in event && typeof (event as MediaQueryListEvent).matches === 'boolean') {
            state.matches = (event as MediaQueryListEvent).matches
          }
          for (const listener of state.listeners) {
            listener(event as MediaQueryListEvent)
          }
          return true
        },
      }
    }
  }

  if (!window.IntersectionObserver) {
    window.IntersectionObserver = class IntersectionObserver {
      readonly root = null
      readonly rootMargin = '0px'
      readonly scrollMargin = '0px'
      readonly thresholds = [0]
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return []
      }
    }
  }
}
