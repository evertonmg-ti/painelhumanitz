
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

  // respostas vazias (204)
  if (response.status === 204) return null

  return response.json()
}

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
  // CONSOLE (WebSocket usa outro arquivo)
  // ==================================================
  // Aqui não vai fetch, apenas WS em console.js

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
  async listSchedules() {
    const res = await fetch("/api/schedules", {
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  },

  async createRestartSchedule(cron) {
    const res = await fetch("/api/schedules/restart", {
      method: "POST",
      headers: BASE_HEADERS(),
      body: JSON.stringify({ cron })
    })
    return handleResponse(res)
  },

  async createMessageSchedule(cron, message) {
    const res = await fetch("/api/schedules/message", {
      method: "POST",
      headers: BASE_HEADERS(),
      body: JSON.stringify({ cron, message })
    })
    return handleResponse(res)
  },

  async deleteSchedule(id) {
    const res = await fetch(`/api/schedules/${id}`, {
      method: "DELETE",
      headers: BASE_HEADERS()
    })
    return handleResponse(res)
  }
}

