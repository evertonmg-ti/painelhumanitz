import { API } from "../api.js"

let pollTimer = null

export async function renderBackup(container) {
  container.innerHTML = `
    <h3 class="mb-4">💾 Backup</h3>

    <div class="card p-3 mb-4">
      <p class="text-muted mb-2">
        Diretório:<br>
        <code>/humanitz/LinuxGSM-master/serverfiles/TSSGame</code>
      </p>

      <button id="btnCreateBackup" class="btn btn-primary">
        💾 Gerar Backup
      </button>

      <div class="progress mt-3 d-none" id="backupProgressBox">
        <div id="backupProgress"
             class="progress-bar progress-bar-striped progress-bar-animated"
             style="width:0%">0%</div>
      </div>

      <div id="backupStatus" class="small mt-2 text-muted"></div>
    </div>

    <div class="card">
      <div class="card-header">Backups Disponíveis</div>
      <div class="table-responsive">
        <table class="table table-dark table-hover mb-0">
          <tbody id="backupTable">
            <tr>
              <td class="text-center text-muted p-3">
                Carregando...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `

  document.getElementById("btnCreateBackup").onclick = startBackup
  await loadBackups()
}

/* =========================
   START BACKUP
========================= */
async function startBackup() {
  const btn = document.getElementById("btnCreateBackup")
  const status = document.getElementById("backupStatus")
  const box = document.getElementById("backupProgressBox")
  const bar = document.getElementById("backupProgress")

  btn.disabled = true
  box.classList.remove("d-none")
  bar.style.width = "0%"
  bar.textContent = "0%"
  status.textContent = "⏳ Gerando backup..."

  try {
    await API.createBackup()
    startPolling()
  } catch {
    btn.disabled = false
    status.textContent = "❌ Erro ao iniciar backup"
  }
}

/* =========================
   POLLING
========================= */
function startPolling() {
  stopPolling()

  pollTimer = setInterval(async () => {
    const s = await API.getBackupStatus()

    const bar = document.getElementById("backupProgress")
    const status = document.getElementById("backupStatus")

    bar.style.width = `${s.progress}%`
    bar.textContent = `${s.progress}%`

    if (!s.running) {
      stopPolling()

      if (s.error) {
        status.textContent = "❌ Erro ao gerar backup"
        showToast("Erro ao gerar backup", "danger")
      } else {
        status.textContent = "✅ Backup concluído com sucesso"
        showToast("Backup concluído com sucesso", "success")

        // 🔥 REFRESH REAL DA PÁGINA
        setTimeout(() => {
          window.loadPage("backup")
        }, 800)
      }
    }
  }, 2000)
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

/* =========================
   LOAD BACKUPS
========================= */
async function loadBackups() {
  const tbody = document.getElementById("backupTable")

  try {
    const status = await API.getBackupStatus()
    const files = await API.listBackups()

    if (!files.length) {
      tbody.innerHTML = `
        <tr>
          <td class="text-center text-muted p-3">
            Nenhum backup encontrado
          </td>
        </tr>`
      return
    }

    tbody.innerHTML = ""

    files.forEach(f => {
      const tr = document.createElement("tr")

      tr.innerHTML = `
        <td>${f}</td>
        <td class="text-end">
          <div class="d-flex gap-2 justify-content-end">
            <button class="btn btn-sm btn-outline-light">⬇</button>
            <button class="btn btn-sm btn-warning" ${status.running ? "disabled" : ""}>♻</button>
            <button class="btn btn-sm btn-danger" ${status.running ? "disabled" : ""}>🗑</button>
          </div>
        </td>
      `

      tr.querySelector(".btn-outline-light").onclick = () => downloadBackup(f)
      tr.querySelector(".btn-warning").onclick = () => restoreBackup(f)
      tr.querySelector(".btn-danger").onclick = () => deleteBackup(f)

      tbody.appendChild(tr)
    })

  } catch {
    tbody.innerHTML = `
      <tr>
        <td class="text-danger text-center p-3">
          Erro ao carregar backups
        </td>
      </tr>`
  }
}

/* =========================
   ACTIONS
========================= */
async function downloadBackup(f) {
  const res = await fetch(`/api/backup/download/${f}`, {
    headers: { Authorization: "Bearer " + localStorage.getItem("token") }
  })

  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = f
  a.click()
  URL.revokeObjectURL(url)
}

async function restoreBackup(f) {
  if (!confirm("Restaurar este backup?\nIsso irá sobrescrever os arquivos atuais.")) return
  await API.restoreBackup(f)
  showToast("Restore concluído com sucesso", "success")
}

async function deleteBackup(f) {
  if (!confirm(`Excluir o backup "${f}"?\nEssa ação não pode ser desfeita.`)) return

  try {
    await API.deleteBackup(f)
    showToast("Backup excluído com sucesso", "success")

    // 🔥 REFRESH REAL
    setTimeout(() => {
      window.loadPage("backup")
    }, 400)

  } catch {
    showToast("Erro ao excluir backup", "danger")
  }
}

/* =========================
   TOAST
========================= */
function showToast(message, type) {
  const div = document.createElement("div")
  div.className = `toast align-items-center text-bg-${type} border-0 position-fixed bottom-0 end-0 m-3`
  div.innerHTML = `<div class="toast-body">${message}</div>`
  document.body.appendChild(div)
  new bootstrap.Toast(div, { delay: 4000 }).show()
  setTimeout(() => div.remove(), 4500)
}

