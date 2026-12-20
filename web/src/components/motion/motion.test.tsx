import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FragmentLoader, Reveal, StaggerGroup, StaggerItem } from './index'

type ObserverRecord = {
  callback: IntersectionObserverCallback
  elements: Element[]
}

function installControllableIntersectionObserver() {
  const records: ObserverRecord[] = []

  class MockIntersectionObserver implements IntersectionObserver {
    readonly root = null
    readonly rootMargin = '0px'
    readonly scrollMargin = '0px'
    readonly thresholds = [0]
    private readonly record: ObserverRecord

    constructor(callback: IntersectionObserverCallback) {
      this.record = { callback, elements: [] }
      records.push(this.record)
    }

    observe(target: Element) {
      this.record.elements.push(target)
    }

    unobserve(target: Element) {
      this.record.elements = this.record.elements.filter((el) => el !== target)
    }

    disconnect() {
      this.record.elements = []
    }

    takeRecords(): IntersectionObserverEntry[] {
      return []
    }
  }

  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)

  return {
    triggerAll(isIntersecting: boolean) {
      act(() => {
        for (const record of records) {
          if (record.elements.length === 0) continue
          const entries = record.elements.map(
            (target) =>
              ({
                target,
                isIntersecting,
                intersectionRatio: isIntersecting ? 1 : 0,
              }) as IntersectionObserverEntry,
          )
          record.callback(entries, {} as IntersectionObserver)
        }
      })
    },
    getObservedCount() {
      return records.reduce((sum, record) => sum + record.elements.length, 0)
    },
  }
}

function dispatchReducedMotionChange(matches: boolean) {
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
  act(() => {
    mql.dispatchEvent({ matches, media: '(prefers-reduced-motion: reduce)' } as MediaQueryListEvent)
  })
}

describe('motion components', () => {
  afterEach(() => {
    cleanup()
    dispatchReducedMotionChange(false)
    vi.unstubAllGlobals()
  })

  it('keeps Reveal hidden with vertical offset until intersecting when immediate is false', async () => {
    const observer = installControllableIntersectionObserver()

    render(
      <Reveal className="custom-reveal" distance={24} duration={0.1}>
        <p>Sección bajo el pliegue</p>
      </Reveal>,
    )

    const wrapper = screen.getByText('Sección bajo el pliegue').parentElement as HTMLElement
    expect(wrapper).toHaveClass('custom-reveal')
    expect(Number(wrapper.style.opacity)).toBeLessThan(0.01)
    expect(wrapper.style.transform).toBe('translateY(24px)')
    expect(observer.getObservedCount()).toBeGreaterThan(0)

    observer.triggerAll(true)

    await waitFor(() => {
      expect(wrapper.style.opacity).toBe('1')
    })
  })

  it('collapses Reveal vertical transform when prefers-reduced-motion is active', async () => {
    dispatchReducedMotionChange(true)

    const { container } = render(
      <Reveal immediate distance={28}>
        <p>Contenido sin desplazamiento</p>
      </Reveal>,
    )

    const wrapper = container.firstElementChild as HTMLElement
    expect(wrapper.style.transform).toBe('translateY(0px)')

    await waitFor(() => {
      expect(wrapper.style.opacity).toBe('1')
    })
  })

  it('staggers StaggerGroup items after intersection', async () => {
    const observer = installControllableIntersectionObserver()

    render(
      <StaggerGroup className="stagger-test" stagger={0.05}>
        <StaggerItem distance={18} duration={0.1}>
          <span>Elemento A</span>
        </StaggerItem>
        <StaggerItem distance={18} duration={0.1}>
          <span>Elemento B</span>
        </StaggerItem>
      </StaggerGroup>,
    )

    const itemA = screen.getByText('Elemento A').parentElement as HTMLElement
    const itemB = screen.getByText('Elemento B').parentElement as HTMLElement
    expect(Number(itemA.style.opacity)).toBeLessThan(0.01)
    expect(itemA.style.transform).toBe('translateY(18px)')
    expect(Number(itemB.style.opacity)).toBeLessThan(0.01)
    expect(itemB.style.transform).toBe('translateY(18px)')

    observer.triggerAll(true)

    await waitFor(() => {
      expect(itemA.style.opacity).toBe('1')
      expect(itemB.style.opacity).toBe('1')
    })
  })

  it('collapses StaggerItem vertical transform under prefers-reduced-motion', () => {
    dispatchReducedMotionChange(true)

    render(
      <StaggerGroup immediate>
        <StaggerItem distance={20}>
          <span>Sin salto</span>
        </StaggerItem>
      </StaggerGroup>,
    )

    const item = screen.getByText('Sin salto').parentElement as HTMLElement
    expect(item.style.transform).toBe('translateY(0px)')
  })

  it('renders FragmentLoader default section variant, diagram variant, and minHeight', () => {
    const { container, rerender } = render(
      <FragmentLoader label="Abriendo sección…" className="extra-loader" minHeight="280px" />,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).not.toHaveAttribute('aria-busy')
    expect(status).toHaveClass('fragment-loader', 'fragment-loader--section', 'extra-loader')
    expect(status).toHaveStyle({ minHeight: '280px' })
    expect(container.querySelector('.cheese-wheel-wrap')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('.cheese-wheel__wedge')).toHaveLength(6)
    expect(screen.getByText('Abriendo sección…')).toBeInTheDocument()

    rerender(<FragmentLoader variant="diagram" label="Renderizando diagrama…" />)
    expect(screen.getByRole('status')).toHaveClass('fragment-loader--diagram')

    rerender(<FragmentLoader variant="viewer" label="Cargando geometría STL…" />)
    expect(screen.getByRole('status')).toHaveClass('fragment-loader--viewer')
  })
})
