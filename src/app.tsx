import { useEffect } from "react"
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom"
import { isGameMode } from "./lib/game-config"
import { GamePage } from "./pages/game-page"
import { HomePage } from "./pages/home-page"

function GameRoute() {
  const { mode } = useParams()

  if (!isGameMode(mode)) {
    return <Navigate to="/" replace />
  }

  return <GamePage key={mode} mode={mode} />
}

export function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/oyun/:mode" element={<GameRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
