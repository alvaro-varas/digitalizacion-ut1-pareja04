import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import type { UnitEntry } from '../../types/content'
import { CheeseWheelSelector } from './CheeseWheelSelector'
import { MouseBuilderBanner } from './MouseBuilderBanner'

const sampleEntries: UnitEntry[] = [
  {
    id: 'proyecto',
    number: 0,
    title: 'README del proyecto',
    description: 'Resumen general.',
    order: 0,
    readme: 'README.md',
    readmeUrl: 'content/README.md',
    sourceUrl: 'https://github.com/alvaro-varas/digitalizacion-ut1-pareja04/blob/master/README.md',
    folderUrl: 'https://github.com/alvaro-varas/digitalizacion-ut1-pareja04',
  },
  {
    id: 'ut1-it-ot',
    number: 1,
    title: 'Análisis IT/OT',
    description: 'Entorno OT y conservación.',
    order: 1,
    readme: 'ut1-it-ot/README.md',
    readmeUrl: 'content/ut1-it-ot/README.md',
    sourceUrl: 'https://github.com/alvaro-varas/digitalizacion-ut1-pareja04/blob/master/ut1-it-ot/README.md',
    folderUrl: 'https://github.com/alvaro-varas/digitalizacion-ut1-pareja04/tree/master/ut1-it-ot',
  },
  {
    id: 'ut2-thd-microbit',
    number: 2,
    title: 'Control micro:bit',
    description: 'Sensores y alertas locales.',
    order: 2,
    readme: 'ut2-thd-microbit/README.md',
    readmeUrl: 'content/ut2-thd-microbit/README.md',
    sourceUrl: 'https://github.com/alvaro-varas/digitalizacion-ut1-pareja04/blob/master/ut2-thd-microbit/README.md',
    folderUrl: 'https://github.com/alvaro-varas/digitalizacion-ut1-pareja04/tree/master/ut2-thd-microbit',
  },
]

function makeFutureEntries(count: number): UnitEntry[] {
  return [
    ...sampleEntries,
    ...Array.from({ length: count }, (_, i) => {
      const n = i + 3
      return {
        id: `ut${n}-unidad`,
        number: n,
        title: `Unidad ${n}`,
        description: `Descripción de UT${n}.`,
        order: n,
        readme: `ut${n}-unidad/README.md`,
        readmeUrl: `content/ut${n}-unidad/README.md`,
        sourceUrl: `https://github.com/alvaro-varas/digitalizacion-ut1-pareja04/blob/master/ut${n}-unidad/README.md`,
        folderUrl: `https://github.com/alvaro-varas/digitalizacion-ut1-pareja04/tree/master/ut${n}-unidad`,
      }
    }),
  ]
}

describe('CheeseWheelSelector', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders one slice per entry, updates the preview on hover, and navigates on click', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/docs']}>
        <Routes>
          <Route path="/docs" element={<CheeseWheelSelector entries={sampleEntries} />} />
          <Route path="/docs/:unitId" element={<p>Destino abierto</p>} />
        </Routes>
      </MemoryRouter>,
    )

    const ut2Slice = screen.getByRole('button', { name: 'Abrir UT2: Control micro:bit' })
    expect(screen.getByRole('heading', { name: 'README del proyecto' })).toBeInTheDocument()

    await user.hover(ut2Slice)
    expect(screen.getByRole('heading', { name: 'Control micro:bit' })).toBeInTheDocument()
    expect(screen.getByText('Sensores y alertas locales.')).toBeInTheDocument()

    await user.click(ut2Slice)
    expect(screen.getByText('Destino abierto')).toBeInTheDocument()
  })

  it('scales cleanly with future units (UT3, UT4, UT5, UT6+) and abbreviates README label', () => {
    const entries = makeFutureEntries(5) // README + UT1..UT7 = 8 slices

    render(
      <MemoryRouter>
        <CheeseWheelSelector entries={entries} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: 'Abrir UT4: Unidad 4' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir UT5: Unidad 5' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir README: README del proyecto' })).toHaveTextContent('00')
  })

  it('blocks pointer interaction in the center hole deadzone', () => {
    const { container } = render(
      <MemoryRouter>
        <CheeseWheelSelector entries={sampleEntries} />
      </MemoryRouter>,
    )

    const deadzone = container.querySelector('.cheese-selector__deadzone')
    const core = container.querySelector('.cheese-selector__core')
    expect(deadzone).toBeInTheDocument()
    expect(core).toBeInTheDocument()
    expect(deadzone).toHaveAttribute('aria-hidden', 'true')
    expect(core).toHaveAttribute('aria-hidden', 'true')
    expect(Number(deadzone?.getAttribute('r'))).toBeGreaterThan(Number(core?.getAttribute('r')))
  })
})

describe('MouseBuilderBanner', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders as a decorative non-blocking strip without fake loading role', () => {
    const { container } = render(<MouseBuilderBanner documentKey="ut1-it-ot" />)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    const strip = container.querySelector('.mouse-strip')
    expect(strip).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('.mouse-builder__runner')).toHaveLength(2)
    expect(container.querySelectorAll('.mouse-builder__crumb')).toHaveLength(3)
  })
})
