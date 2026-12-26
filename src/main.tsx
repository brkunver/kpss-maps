import "@fontsource-variable/bricolage-grotesque"
import "@fontsource-variable/instrument-sans"
import "@fontsource-variable/jetbrains-mono"
import "leaflet/dist/leaflet.css"
import "./styles/tokens.css"
import "./styles/base.css"
import "./styles/home.css"
import "./styles/game.css"
import "./styles/map.css"
import "./styles/dialogs.css"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { HashRouter } from "react-router-dom"
import { App } from "./app"

const rootElement = document.getElementById("root")

if (!rootElement) {
  throw new Error("Kök eleman bulunamadı.")
}

createRoot(rootElement).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
