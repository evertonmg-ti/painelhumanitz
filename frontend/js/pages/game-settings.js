import { API } from "../api.js"

export async function renderGameSettings(container) {
  container.innerHTML = `
    <h3 class="mb-4">⚙ Game Server Settings</h3>

    <div class="card">
      <div class="card-header">
        GameServerSettings.ini
      </div>

      <div class="card-body">
        <textarea id="settingsContent"
                  class="form-control font-monospace"
                  rows="22"
                  spellcheck="false"
                  placeholder="Carregando..."></textarea>

        <div class="d-flex justify-content-end gap-2 mt-3">
          <button id="btnReload" class="btn btn-outline-light btn-sm">
            🔄 Recarregar
          </button>

          <button id="btnSave" class="btn btn-success btn-sm">
            💾 Salvar
          </button>
        </div>
      </div>
    </div>
  `

  bindActions()
  await loadSettings()
}

/* =========================
   LOAD
========================= */
async function loadSettings() {
  const textarea = document.getElementById("settingsContent")

  try {
    const res = await API.getGameSettings()
    textarea.value = res.content
  } catch (e) {
    textarea.value = ""
    alert("Erro ao carregar GameServerSettings.ini\n" + e.message)
  }
}

/* =========================
   ACTIONS
========================= */
function bindActions() {
  document.getElementById("btnSave").onclick = async () => {
    const content = document.getElementById("settingsContent").value

    if (!confirm("Salvar alterações no GameServerSettings.ini?")) return

    try {
      await API.saveGameSettings(content)
      alert("Configurações salvas com sucesso")
    } catch (e) {
      alert("Erro ao salvar configurações")
    }
  }

  document.getElementById("btnReload").onclick = loadSettings
}

