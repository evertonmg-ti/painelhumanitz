import { API } from "../api.js"

let schedulesCache = []
let editingId = null

export async function renderSchedules(container) {
  container.innerHTML = `
    <h3 class="mb-4">⏱ Schedules</h3>

    <!-- CREATE -->
    <div class="card p-3 mb-4">
      <h6 class="mb-3">➕ Novo Schedule</h6>

      <div class="row g-2 align-items-end">
        <div class="col-md-3">
          <label class="form-label">Tipo</label>
          <select id="schedType" class="form-select">
            <option value="restart">Restart do Servidor</option>
            <option value="message">Mensagem (RCON)</option>
          </select>
        </div>

        <div class="col-md-3">
          <label class="form-label">Cron</label>
          <input id="schedCron" class="form-control" placeholder="0 */6 * * *">
        </div>

        <div class="col-md-4">
          <label class="form-label">Mensagem</label>
          <input id="schedMessage" class="form-control" disabled>
        </div>

        <div class="col-md-2 d-grid">
          <button id="btnCreateSchedule" class="btn btn-primary">
            Criar
          </button>
        </div>
      </div>
    </div>

    <!-- LIST -->
    <div class="card">
      <div class="card-header">Schedules Ativos</div>

      <div class="table-responsive">
        <table class="table table-dark table-hover mb-0">
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Cron</th>
              <th>Mensagem</th>
              <th class="text-end" style="width:180px"></th>
            </tr>
          </thead>
          <tbody id="schedulesTable"></tbody>
        </table>
      </div>
    </div>
  `

  bindCreateForm()
  await loadSchedules()
}

/* ===============================
   CREATE
================================ */
function bindCreateForm() {
  const typeSel = document.getElementById("schedType")
  const msgInput = document.getElementById("schedMessage")

  typeSel.onchange = () => {
    msgInput.disabled = typeSel.value !== "message"
    msgInput.value = ""
  }

  document.getElementById("btnCreateSchedule").onclick = async () => {
    const cron = document.getElementById("schedCron").value.trim()
    const type = typeSel.value
    const message = msgInput.value.trim()

    if (!cron) return alert("Cron obrigatório")

    try {
      if (type === "restart") {
        await API.createRestartSchedule(cron)
      } else {
        if (!message) return alert("Mensagem obrigatória")
        await API.createMessageSchedule(cron, message)
      }

      document.getElementById("schedCron").value = ""
      msgInput.value = ""
      await loadSchedules()
    } catch (e) {
      alert(e.message)
    }
  }
}

/* ===============================
   LOAD
================================ */
async function loadSchedules() {
  const tbody = document.getElementById("schedulesTable")
  schedulesCache = await API.listSchedules()

  if (!schedulesCache.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-muted p-3">
          Nenhum schedule configurado
        </td>
      </tr>`
    return
  }

  tbody.innerHTML = ""
  schedulesCache.forEach(s => renderRow(s, tbody))
}

/* ===============================
   ROW
================================ */
function renderRow(s) {
  const tbody = document.getElementById("schedulesTable")
  const tr = document.createElement("tr")

  const isEditing = editingId === s.id

  tr.innerHTML = `
    <td>
      <span class="schedule-badge ${s.type}">
        ${s.type.toUpperCase()}
      </span>
    </td>

    <td>
      ${
        isEditing
          ? `<input class="form-control form-control-sm" id="cron-${s.id}" value="${s.cron}">`
          : s.cron
      }
    </td>

    <td>
      ${
        s.type === "message"
          ? isEditing
            ? `<input class="form-control form-control-sm" id="msg-${s.id}" value="${s.message || ""}">`
            : s.message
          : "-"
      }
    </td>

    <td class="text-end">
      <div class="schedule-actions">
        ${
          isEditing
            ? `
              <button class="btn btn-icon btn-save" data-save="${s.id}" title="Salvar">
                💾
              </button>
              <button class="btn btn-icon btn-cancel" data-cancel title="Cancelar">
                ✕
              </button>
            `
            : `
              <button class="btn btn-icon btn-edit" data-edit="${s.id}" title="Editar">
                ✏️
              </button>
              <button class="btn btn-icon btn-delete" data-del="${s.id}" title="Excluir">
                🗑
              </button>
            `
        }
      </div>
    </td>
  `

  tbody.appendChild(tr)

  // DELETE
  const delBtn = tr.querySelector(`[data-del="${s.id}"]`)
  if (delBtn) {
    delBtn.onclick = async () => {
      if (!confirm("Deseja excluir este schedule?")) return
      await API.deleteSchedule(s.id)
      loadSchedules()
    }
  }

  // EDIT
  const editBtn = tr.querySelector(`[data-edit="${s.id}"]`)
  if (editBtn) {
    editBtn.onclick = () => {
      editingId = s.id
      loadSchedules()
    }
  }

  // SAVE
  const saveBtn = tr.querySelector(`[data-save="${s.id}"]`)
  if (saveBtn) {
    saveBtn.onclick = async () => {
      const newCron = document.getElementById(`cron-${s.id}`).value
      const newMsg =
        s.type === "message"
          ? document.getElementById(`msg-${s.id}`).value
          : null

      await API.deleteSchedule(s.id)

      if (s.type === "restart") {
        await API.createRestartSchedule(newCron)
      } else {
        await API.createMessageSchedule(newCron, newMsg)
      }

      editingId = null
      loadSchedules()
    }
  }

  // CANCEL
  const cancelBtn = tr.querySelector("[data-cancel]")
  if (cancelBtn) {
    cancelBtn.onclick = () => {
      editingId = null
      loadSchedules()
    }
  }
}

