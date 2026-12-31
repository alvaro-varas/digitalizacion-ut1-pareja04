import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ThemeProvider } from '../../contexts/ThemeContext'
import { GuideMouse } from './GuideMouse'
import { HeaderMouse } from './HeaderMouse'

function renderGuide(entry = '/') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[entry]}>
        <GuideMouse />
      </MemoryRouter>
    </ThemeProvider>,
  )
}

describe('GuideMouse and CatChaser', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('opens a contextual guide panel for the current route and toggles the chasing cat', async () => {
    const user = userEvent.setup()

    const { container } = renderGuide('/lab')

    // Cat starts inactive by default
    expect(container.querySelector('.cat-chaser')).not.toBeInTheDocument()

    // Open guide mouse
    const fab = screen.getByRole('button', { name: 'Abrir ratón guía de navegación' })
    await user.click(fab)

    const dialog = screen.getByRole('dialog', { name: 'Ratón guía de navegación' })
    expect(dialog).toBeInTheDocument()
    expect(dialog).toHaveTextContent('Laboratorio 3D')

    // Toggle cat on and verify sessionStorage persistence + DOM mount
    const toggle = screen.getByRole('button', { name: /Gato perseguidor:/ })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(sessionStorage.getItem('queseria-cat-enabled')).toBe('true')
    expect(container.querySelector('.cat-chaser')).toBeInTheDocument()

    // Close guide
    await user.click(screen.getByRole('button', { name: 'Cerrar guía' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders only the active theme mascot with a static reduced-motion source', () => {
    const { container } = renderGuide()

    const light = container.querySelector('.guide-mouse__mascot-layer--light')
    expect(light).not.toBeNull()
    expect(container.querySelector('.guide-mouse__mascot-layer--dark')).toBeNull()

    const lightSource = light?.querySelector('source')
    expect(lightSource?.getAttribute('media')).toBe('(prefers-reduced-motion: reduce)')
    expect(lightSource?.getAttribute('srcset')).toContain('/mascot/mouse-guide.webp')
    expect(light?.querySelector('img')?.getAttribute('src')).toContain('/mascot/mouse-guide-anim.webp')

    cleanup()
    sessionStorage.setItem('queseria-theme', 'dracula')
    const dracula = renderGuide().container

    const dark = dracula.querySelector('.guide-mouse__mascot-layer--dark')
    expect(dark).not.toBeNull()
    expect(dracula.querySelector('.guide-mouse__mascot-layer--light')).toBeNull()
    expect(dark?.querySelector('source')?.getAttribute('srcset')).toContain(
      '/mascot/mouse-guide-dracula.webp',
    )
    expect(dark?.querySelector('img')?.getAttribute('src')).toContain(
      '/mascot/mouse-guide-dracula-anim.webp',
    )
  })

  it('falls back to the inline SVG when the mascot image fails to load', () => {
    const { container } = renderGuide()

    const image = container.querySelector('.guide-mouse__mascot img')
    expect(image).not.toBeNull()
    fireEvent.error(image as Element)

    expect(container.querySelector('.guide-mouse__mascot')).not.toBeInTheDocument()
    expect(container.querySelector('.guide-mouse__fab svg')).not.toBeNull()
  })

  it('respects stored cat-enabled preference across remounts', () => {
    sessionStorage.setItem('queseria-cat-enabled', 'true')

    const { container } = renderGuide()

    expect(container.querySelector('.cat-chaser')).toBeInTheDocument()
  })

  it('renders the decorative header mouse next to the wordmark', () => {
    const { container } = render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/']}>
          <GuideMouse />
          <HeaderMouse />
        </MemoryRouter>
      </ThemeProvider>,
    )

    const mouse = container.querySelector('.wordmark__mouse')
    expect(mouse).not.toBeNull()
    expect(mouse?.tagName.toLowerCase()).toBe('svg')
    expect(mouse).toHaveAttribute('aria-hidden', 'true')
  })
})
