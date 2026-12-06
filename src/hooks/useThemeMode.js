import { useContext } from 'react'
import { ThemeModeContext } from '../context/contexts'

export const useThemeMode = () => useContext(ThemeModeContext)
