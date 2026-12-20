import { useEffect, useId, useState } from 'react'
import { useTheme } from '../../contexts/useTheme'
import { FragmentLoader } from '../motion'

interface MermaidDiagramProps {
  chart: string
  onError: () => void
}

export default function MermaidDiagram({ chart, onError }: MermaidDiagramProps) {
  const componentId = useId().replace(/:/g, '')
  const { theme } = useTheme()
  const [rendered, setRendered] = useState<{ key: string; svg: string } | null>(null)
  const renderKey = `${theme}:${chart}`

  useEffect(() => {
    let active = true

    import('mermaid')
      .then(async ({ default: mermaid }) => {
        const isDark = theme === 'dracula'
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily: '"Hanken Grotesk", ui-sans-serif, sans-serif',
          themeVariables: isDark
            ? {
                darkMode: true,
                background: '#22212c',
                mainBkg: '#2c293a',
                nodeBorder: '#bd93f9',
                primaryColor: '#2c293a',
                primaryTextColor: '#f1eef8',
                primaryBorderColor: '#bd93f9',
                secondaryColor: '#282536',
                secondaryTextColor: '#e2dff0',
                secondaryBorderColor: '#6d5d9e',
                tertiaryColor: '#1f1d2a',
                tertiaryTextColor: '#d4cfe6',
                lineColor: '#9e95b8',
                textColor: '#f1eef8',
                clusterBkg: '#262334',
                clusterBorder: '#4e4866',
                edgeLabelBackground: '#22212c',
                attributeBackgroundColorOdd: '#2a2738',
                attributeBackgroundColorEven: '#23202f',
                rowOdd: '#2a2738',
                rowEven: '#23202f',
                fontFamily: '"Hanken Grotesk", ui-sans-serif, sans-serif',
              }
            : {
                darkMode: false,
                background: '#f2ead8',
                mainBkg: '#efe5cf',
                nodeBorder: '#8b4513',
                primaryColor: '#efe5cf',
                primaryTextColor: '#2b2016',
                primaryBorderColor: '#8b4513',
                secondaryColor: '#e9ddc4',
                secondaryTextColor: '#3a2c1e',
                secondaryBorderColor: '#b59d7e',
                tertiaryColor: '#f7f1e3',
                tertiaryTextColor: '#3a2c1e',
                lineColor: '#7a6550',
                textColor: '#2b2016',
                clusterBkg: '#ede3cc',
                clusterBorder: '#c5b396',
                edgeLabelBackground: '#f2ead8',
                attributeBackgroundColorOdd: '#efe5cf',
                attributeBackgroundColorEven: '#f7f1e3',
                rowOdd: '#efe5cf',
                rowEven: '#f7f1e3',
                fontFamily: '"Hanken Grotesk", ui-sans-serif, sans-serif',
              },
        })
        return mermaid.render(`diagram-${componentId}`, chart)
      })
      .then((result) => {
        if (active) setRendered({ key: renderKey, svg: result.svg })
      })
      .catch(() => {
        if (active) onError()
      })

    return () => {
      active = false
    }
  }, [chart, componentId, onError, renderKey, theme])

  if (rendered?.key !== renderKey) {
    return <FragmentLoader variant="diagram" label="Renderizando diagrama…" />
  }
  return <div className="mermaid-diagram cheese-reveal" dangerouslySetInnerHTML={{ __html: rendered.svg }} />
}
