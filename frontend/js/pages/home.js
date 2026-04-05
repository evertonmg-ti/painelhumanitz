import { API } from "../api.js"

let statusInterval = null

async function updateStatus() {
  try {
    const stateBadge = document.getElementById("srvState")
    if (!stateBadge) return // Home não está ativa

    const s = await API.getStatus()

    // ======================
    // STATUS
    // ======================
    if (s.running) {
      stateBadge.textContent = "RUNNING"
      stateBadge.className = "badge badge-status badge-running"
    } else {
      stateBadge.textContent = "STOPPED"
      stateBadge.className = "badge badge-status badge-stopped"
    }

    // ======================
    // UPTIME / STARTED AT
    // ======================
    const uptimeEl = document.getElementById("uptime")
    const startedAtEl = document.getElementById("startedAt")

    if (uptimeEl) uptimeEl.textContent = s.uptime || "-"
    if (startedAtEl) startedAtEl.textContent = s.started_at || "-"

    // ======================
    // PLAYERS BADGE (X / Y)
    // ======================
    const playersOnlineEl = document.getElementById("playersOnline")
    if (playersOnlineEl) {
      const online = s.players_online ?? 0
      const max = s.max_players ?? "?"
      playersOnlineEl.textContent = `${online} / ${max}`
    }

    // ======================
    // PLAYERS LIST
    // ======================
    const list = document.getElementById("playersList")
    if (!list) return

    list.innerHTML = ""

    if (Array.isArray(s.players) && s.players.length > 0) {
      s.players.forEach(p => {
        const row = document.createElement("div")
        row.className = "player-row d-flex px-3 py-2 align-items-center"

        row.innerHTML = `
          <div class="player-col-name">${p.name}</div>
          <div class="player-col-id text-end">${p.steamid}</div>
        `

        list.appendChild(row)
      })
    } else {
      list.innerHTML = `
        <div class="text-muted p-3 text-center">
          Nenhum player conectado
        </div>
      `
    }

    // ======================
    // BOTÕES
    // ======================
    const btnStart = document.getElementById("btnStart")
    const btnStop = document.getElementById("btnStop")
    const btnRestart = document.getElementById("btnRestart")

    if (btnStart) btnStart.disabled = s.running
    if (btnStop) btnStop.disabled = !s.running
    if (btnRestart) btnRestart.disabled = !s.running

  } catch (e) {
    console.error("Erro ao atualizar status:", e)
  }
}

function startAutoRefresh() {
  if (statusInterval) return
  statusInterval = setInterval(updateStatus, 15000)
}

export function renderHome(container) {
  container.innerHTML = `
    <h3 class="mb-4">🎮 Humanitz Server</h3>

    <div class="card mb-4 p-3 server-bar">
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">

        <!-- LEFT -->
        <div class="d-flex align-items-center gap-3">
          <span id="srvState" class="badge badge-status badge-stopped">
            STOPPED
          </span>

          <div class="status-info d-flex align-items-center gap-4 small">
            <div class="d-flex align-items-center gap-2">
              <span>⏱</span>
              <span>Uptime <strong id="uptime" class="ms-1 text-light">-</strong></span>
            </div>

            <div class="d-flex align-items-center gap-2">
              <span>📅</span>
              <span>Started <strong id="startedAt" class="ms-1 text-light">-</strong></span>
            </div>
          </div>
        </div>

        <!-- RIGHT -->
        <div class="d-flex gap-2">
          <button id="btnStart" class="btn btn-start">▶ Iniciar</button>
          <button id="btnRestart" class="btn btn-restart">↻ Reiniciar</button>
          <button id="btnStop" class="btn btn-stop">■ Parar</button>
        </div>
      </div>
    </div>

    <!-- METRICS + PLAYERS -->
    <div class="row g-3 mb-4">

      <!-- PLAYERS BADGE -->
      <div class="col-md-2">
        <div class="card p-3 text-center">
          <div class="metric" id="playersOnline">0 / ?</div>
          <div class="metric-label">Players</div>
        </div>
      </div>

      <!-- CONNECTED PLAYERS -->
      <div class="col-md-10">
        <div class="card">
          <div class="card-header">Connected Players</div>

          <div class="players-header d-flex px-3 py-2">
            <div class="player-col-name">Name</div>
            <div class="player-col-id text-end">SteamID</div>
          </div>

          <div id="playersList" class="player-list">
            <div class="text-muted p-3 text-center">
              Nenhum player conectado
            </div>
          </div>
        </div>
      </div>
    </div>
  `

  // ======================
  // BOTÕES
  // ======================
  document.getElementById("btnStart").onclick = async () => {
    if (!confirm("Deseja iniciar o servidor?")) return
    await API.startServer()
    setTimeout(updateStatus, 3000)
  }

  document.getElementById("btnStop").onclick = async () => {
    if (!confirm("Deseja parar o servidor?")) return
    await API.stopServer()
    setTimeout(updateStatus, 3000)
  }

  document.getElementById("btnRestart").onclick = async () => {
    if (!confirm("Deseja reiniciar o servidor?")) return
    await API.restartServer()
    setTimeout(updateStatus, 5000)
  }

  updateStatus()
  startAutoRefresh()
}

