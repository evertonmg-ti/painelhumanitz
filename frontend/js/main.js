import { renderHome } from "./pages/home.js"
import { renderConsole } from "./pages/console.js"
import { renderSchedules } from "./pages/schedules.js"
import { renderConfigFiles } from "./pages/config-files.js"
import { renderVPS } from "./pages/vps.js"
import { renderBackup } from "./pages/backup.js"
import { renderGameSettings } from "./pages/game-settings.js"
import { renderLogs } from "./pages/logs.js"
import { renderPlayers } from "./pages/players.js"

const content = document.getElementById("content")

// ===============================
// ROUTES
// ===============================
const routes = {
  home: renderHome,
  console: renderConsole,
  schedules: renderSchedules,
  "config-files": renderConfigFiles,
  vps: renderVPS,
  backup: renderBackup,
  "game-settings": renderGameSettings,
  logs: renderLogs,
  players: renderPlayers
}

// ===============================
// LOAD PAGE
// ===============================
function loadPage(page) {
  const render = routes[page]
  if (!render) return

  // limpa conteúdo
  content.innerHTML = ""

  // renderiza página
  render(content)

  // menu ativo
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.remove("active")
    if (link.dataset.page === page) {
      link.classList.add("active")
    }
  })
}
/* 🔥🔥🔥 LINHA OBRIGATÓRIA 🔥🔥🔥 */
window.loadPage = loadPage

// ===============================
// MENU CLICK
// ===============================
document.querySelectorAll(".menu-item").forEach(link => {
  link.addEventListener("click", () => {
    loadPage(link.dataset.page)
  })
})

// ===============================
// LOGOUT
// ===============================
const btnLogout = document.getElementById("btnLogout")
if (btnLogout) {
  btnLogout.onclick = () => {
    localStorage.removeItem("token")
    window.location.href = "/login.html"
  }
}

// ===============================
// AUTH CHECK
// ===============================
const token = localStorage.getItem("token")
if (!token) {
  window.location.href = "/login.html"
}

// ===============================
// INITIAL LOAD
// ===============================
loadPage("home")
