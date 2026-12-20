import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { GuideMouse } from './GuideMouse'

describe('GuideMouse and CatChaser', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('opens a contextual guide panel for the current route and toggles the chasing cat', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <MemoryRouter initialEntries={['/lab']}>
        <GuideMouse />
      </MemoryRouter>,
    )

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

  it('respects stored cat-enabled preference across remounts', () => {
    sessionStorage.setItem('queseria-cat-enabled', 'true')

    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <GuideMouse />
      </MemoryRouter>,
    )

    expect(container.querySelector('.cat-chaser')).toBeInTheDocument()
  })
})
