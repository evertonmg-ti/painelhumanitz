// ==================================================
// BASE HELPERS
// ==================================================

const BASE_HEADERS = () => ({
  "Content-Type": "application/json",
  "Authorization": "Bearer " + localStorage.getItem("token")
})

async function handleResponse(response) {
  if (!response.ok) {
    let msg = "Erro desconhecido"
    try {
      const data = await response.json()
      msg = data.detail || JSON.stringify(data)
    } catch (e) {
      msg = response.statusText
    }
    throw new Error(msg)
  }

  if (response.status === 204) return null
  return response.json()
}

// ==================================================
// API OBJECT
// ==================================================

export const API = {

  // ==================================================
  // AUTH
  // ==================================================
  async login(user, password) {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, password })
    })
    return handleResponse(res)
  },

  // ==================================================
  // STATUS / HOME
  // ==================================================
  async getStatus() {
    const res = await fetch("/api/status", {
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

  async startServer() {
    const res = await fetch("/api/status/start", {
      method: "POST",
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

  async stopServer() {
    const res = await fetch("/api/status/stop", {
      method: "POST",
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

  async restartServer() {
    const res = await fetch("/api/status/restart", {
      method: "POST",
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

// ======================
// GAME SETTINGS
// ======================
async getGameSettings() {
  const res = await fetch("/api/game-settings", {
    headers: BASE_HEADERS()
  })
  return handleResponse(res)
},

async saveGameSettings(content) {
  const res = await fetch("/api/game-settings", {
    method: "POST",
    headers: BASE_HEADERS(),
    body: JSON.stringify({ content })
  })
  return handleResponse(res)
},


  // ==================================================
  // VPS METRICS
  // ==================================================
  async getMetrics() {
    const res = await fetch("/api/metrics", {
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

  // ==================================================
  // CONFIG FILES
  // ==================================================
  async listConfigFiles() {
    const res = await fetch("/api/config-files", {
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

  async readConfigFile(filename) {
    const res = await fetch(`/api/config-files/${filename}`, {
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

  async saveConfigFile(filename, content) {
    const res = await fetch(`/api/config-files/${filename}`, {
      method: "POST",
      headers: BASE_HEADERS(),
      body: JSON.stringify({ content })
    })
    return handleResponse(res)
  },

  // ==================================================
  // SCHEDULES
  // ==================================================

  // Lista schedules do usuário
  async listSchedules() {
    const res = await fetch("/api/schedules", {
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

  // Cria schedule de restart
  async createRestartSchedule(cron) {
    const res = await fetch("/api/schedules/restart", {
      method: "POST",
      headers: BASE_HEADERS(),
      body: JSON.stringify({ cron })
    })
    return handleResponse(res)
  },

  // Cria schedule de mensagem RCON
  async createMessageSchedule(cron, message) {
    const res = await fetch("/api/schedules/message", {
      method: "POST",
      headers: BASE_HEADERS(),
      body: JSON.stringify({ cron, message })
    })
    return handleResponse(res)
  },

  // Edita schedule existente
  // payload exemplo:
  // { cron: "*/5 * * * *", message?: "texto", type: "restart" | "message" }
  async updateSchedule(id, payload) {
    const res = await fetch(`/api/schedules/${id}`, {
      method: "PUT",
      headers: BASE_HEADERS(),
      body: JSON.stringify(payload)
    })
    return handleResponse(res)
  },

  // Remove schedule
  async deleteSchedule(id) {
    const res = await fetch(`/api/schedules/${id}`, {
      method: "DELETE",
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

// ======================
// BACKUP
// ======================
async createBackup() {
  const res = await fetch("/api/backup", {
    method: "POST",
    headers: BASE_HEADERS()
  })
  return handleResponse(res)
},


async listBackups() {
  const res = await fetch(`/api/backup?ts=${Date.now()}`, {
    headers: BASE_HEADERS(),
    cache: "no-store"
  })
  return handleResponse(res)
},

async restoreBackup(filename) {
  const res = await fetch(`/api/backup/restore/${filename}`, {
    method: "POST",
    headers: BASE_HEADERS()
  })
  return handleResponse(res)
},

async getBackupStatus() {
  const res = await fetch(`/api/backup/status?ts=${Date.now()}`, {
    headers: BASE_HEADERS(),
    cache: "no-store"
  })
  return handleResponse(res)
},

async deleteBackup(filename) {
  const res = await fetch(`/api/backup/${filename}`, {
    method: "DELETE",
    headers: BASE_HEADERS()
  })
  return handleResponse(res)
},

// ======================
// LOGS
// ======================
async listLogs() {
  const res = await fetch("/api/logs", {
    headers: BASE_HEADERS()
  })
  return handleResponse(res)
},

// ======================
// LOG SEARCH
// ======================
async searchLog(filename, query) {
  const res = await fetch(
    `/api/logs/search/${filename}?q=${encodeURIComponent(query)}`,
    { headers: BASE_HEADERS() }
  )
  return handleResponse(res)
},

// ======================
// PLAYERS
// ======================
async listPlayers() {
  const res = await fetch("/api/players", {
    headers: BASE_HEADERS()
  })
  return handleResponse(res)
},

async setPlayerClan(netid, clan, comment) {
  const res = await fetch(`/api/players/clan/${netid}`, {
    method: "POST",
    headers: BASE_HEADERS(),
    body: JSON.stringify({ clan, comment })
  })
  return handleResponse(res)
},

async removePlayerClan(netid) {
  const res = await fetch(`/api/players/clan/${netid}`, {
    method: "DELETE",
    headers: BASE_HEADERS()
  })
  return handleResponse(res)
},
async updatePlayer(payload) {
  const res = await fetch("/api/players", {
    method: "POST",
    headers: BASE_HEADERS(),
    body: JSON.stringify(payload)
  })
  return handleResponse(res)
},
async savePlayer(payload) {
  const res = await fetch("/api/players", {
    method: "POST",
    headers: BASE_HEADERS(),
    body: JSON.stringify(payload)
  })
  return handleResponse(res)
}



}
