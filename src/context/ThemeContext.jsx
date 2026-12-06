import { useEffect, useMemo, useState } from 'react'
import { createTheme, CssBaseline, ThemeProvider } from '@mui/material'
import { StyledEngineProvider } from '@mui/material/styles'
import { ThemeModeContext } from './contexts'

export function ThemeModeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem('maison-theme') || 'light')

  useEffect(() => {
    localStorage.setItem('maison-theme', mode)
    document.documentElement.dataset.theme = mode
  }, [mode])

  const theme = useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: '#3569e8' },
      background: { default: mode === 'dark' ? '#111318' : '#ffffff', paper: mode === 'dark' ? '#1a1d24' : '#ffffff' },
    },
    typography: { fontFamily: 'Inter, "Helvetica Neue", Arial, sans-serif', button: { textTransform: 'none', fontWeight: 600 } },
    shape: { borderRadius: 12 },
  }), [mode])

  const value = useMemo(() => ({ mode, toggleMode: () => setMode((current) => current === 'light' ? 'dark' : 'light') }), [mode])

  return (
    <ThemeModeContext.Provider value={value}>
      <StyledEngineProvider enableCssLayer>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </StyledEngineProvider>
    </ThemeModeContext.Provider>
  )
}

