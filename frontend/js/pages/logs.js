import { API } from "../api.js"

let currentFile = null

export async function renderLogs(container) {
  container.innerHTML = `
    <h3 class="mb-4">📜 Logs do Servidor</h3>

    <div class="row g-3">

      <!-- LISTA DE LOGS -->
      <div class="col-md-4">
        <div class="card h-100">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span>Arquivos de Log</span>
            <button id="btnReloadLogs" class="btn btn-sm btn-outline-light">
              🔄
            </button>
          </div>

          <div class="table-responsive">
            <table class="table table-dark table-hover mb-0">
              <thead>
                <tr>
                  <th>Arquivo</th>
                  <th>Tamanho</th>
                  <th></th>
                </tr>
              </thead>
              <tbody id="logsTable">
                <tr>
                  <td colspan="3" class="text-center text-muted p-3">
                    Carregando...
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- BUSCA / VISUALIZAÇÃO -->
      <div class="col-md-8">
        <div class="card h-100">
          <div class="card-header">
            Buscar no Log
          </div>

          <div class="card-body d-flex flex-column">
            <input id="logSearchInput"
                   class="form-control mb-2"
                   placeholder="Digite e pressione ENTER (ex: ERROR, WARN, RCON)"
                   disabled>

            <pre id="logResult"
                 class="flex-grow-1 bg-dark text-light p-3 rounded"
                 style="overflow:auto; font-size:0.8rem;">
Selecione um arquivo de log
            </pre>
          </div>
        </div>
      </div>

    </div>
  `

  document.getElementById("btnReloadLogs").onclick = loadLogs
  await loadLogs()
}

/* ===============================
   LOAD LOG LIST
================================ */

async function loadLogs() {
  const tbody = document.getElementById("logsTable")

  try {
    const logs = await API.listLogs()

    if (!logs.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="3" class="text-center text-muted p-3">
            Nenhum log encontrado
          </td>
        </tr>
      `
      return
    }

    tbody.innerHTML = ""

    logs.forEach(log => {
      const tr = document.createElement("tr")

      tr.innerHTML = `
        <td class="text-truncate">${log.name}</td>
        <td>${formatSize(log.size)}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-light">
            ⬇
          </button>
        </td>
      `

      // DOWNLOAD
      tr.querySelector("button").onclick = () => downloadLog(log.name)

      // SELECT LOG
      tr.onclick = () => selectLog(log.name)

      tbody.appendChild(tr)
    })

  } catch {
    tbody.innerHTML = `
      <tr>
        <td colspan="3" class="text-danger text-center p-3">
          Erro ao carregar logs
        </td>
      </tr>
    `
  }
}

/* ===============================
   SELECT LOG
================================ */

function selectLog(filename) {
  currentFile = filename

  const input = document.getElementById("logSearchInput")
  const result = document.getElementById("logResult")

  input.disabled = false
  input.value = ""
  result.textContent = `Arquivo selecionado: ${filename}\nDigite um termo e pressione ENTER`

  input.onkeydown = e => {
    if (e.key === "Enter") {
      searchInLog()
    }
  }
}

/* ===============================
   SEARCH
================================ */

async function searchInLog() {
  const input = document.getElementById("logSearchInput")
  const result = document.getElementById("logResult")

  if (!currentFile || !input.value.trim()) return

  result.textContent = "🔍 Buscando..."

  try {
    const res = await API.searchLog(currentFile, input.value.trim())

    if (!res.lines.length) {
      result.textContent = "Nenhuma ocorrência encontrada."
      return
    }

    result.textContent = res.lines.join("\n")

  } catch {
    result.textContent = "Erro ao buscar no log"
  }
}

/* ===============================
   DOWNLOAD
================================ */

function downloadLog(filename) {
  fetch(`/api/logs/download/${filename}`, {
    headers: {
      "Authorization": "Bearer " + localStorage.getItem("token")
    }
  })
    .then(res => res.blob())
    .then(blob => {
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
    })
}

/* ===============================
   UTILS
================================ */

function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B"
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
  return (bytes / (1024 * 1024)).toFixed(2) + " MB"
}

