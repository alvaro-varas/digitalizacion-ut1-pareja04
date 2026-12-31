import { defineShape } from 'botijo'
import { Botijo } from 'botijo/react'
import { useTheme } from '../../contexts/useTheme'

const MOUSE_SHAPE = defineShape({
  softness: 4,
  parts: [
    [0, 10, 30],
    [-22, -18, 18],
    [22, -18, 18],
  ],
})

const MOUSE_COLORS = {
  queseria: ['#bfb9b2', '#8d8882'],
  dracula: ['#5d4a80', '#3d2f57'],
} as const

export function HeaderMouse() {
  const { theme } = useTheme()

  return (
    <Botijo
      className="wordmark__mouse"
      shape={MOUSE_SHAPE}
      color={MOUSE_COLORS[theme]}
      eyes="big"
      finish="plush"
      size={44}
      follow
    />
  )
}
