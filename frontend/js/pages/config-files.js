import { API } from "../api.js"

/**
 * MAPA DE METADADOS DOS ARQUIVOS
 * Aqui você controla descrição, tipo e se pode editar
 */
const FILE_META = {
  "F_ConnectedPlayers.txt": {
    description: "Lista temporária de jogadores conectados no servidor.",
    type: "log",
    readonly: true
  },
  "WelcomeMessage.txt": {
    description: "Mensagem exibida para os jogadores quando entram no servidor.",
    type: "config",
    readonly: false
  },
  "PlayerConnectedLog.txt": {
    description: "Log histórico de conexões de jogadores.",
    type: "log",
    readonly: true
  },
  "PlayerIDMapped.txt": {
    description: "Mapeamento de SteamID para nomes dos jogadores.",
    type: "system",
    readonly: false
  },
  "F_BannedPlayers.txt": {
    description: "Lista de jogadores banidos do servidor.",
    type: "config",
    readonly: false
  }
}

export function renderConfigFiles(container) {
  container.innerHTML = `
    <h3 class="mb-4">📄 Config Files</h3>

    <div class="row g-3">
      <!-- FILE LIST -->
      <div class="col-md-4">
        <div class="card">
          <div class="card-header">Arquivos</div>
          <ul class="list-group list-group-flush" id="fileList"></ul>
        </div>
      </div>

      <!-- EDITOR -->
      <div class="col-md-8 d-none" id="editor">
        <div class="card h-100">
          <div class="card-header d-flex justify-content-between align-items-center">
            <div>
              <strong id="fileName"></strong>
              <div class="small text-muted mt-1" id="fileDesc"></div>
            </div>

            <span id="fileBadge" class="badge"></span>
          </div>

          <div class="card-body d-flex flex-column">
            <div id="readonlyAlert" class="alert alert-warning d-none">
              Este arquivo é somente leitura.
            </div>

            <textarea id="fileContent"
                      class="form-control flex-grow-1 mb-3"
                      rows="18"></textarea>

            <div class="text-end">
              <button class="btn btn-success"
                      id="btnSave">
                💾 Salvar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `

  loadFiles()
}

/* ===============================
   LOAD FILE LIST
================================ */

async function loadFiles() {
  const list = document.getElementById("fileList")
  list.innerHTML = ""

  const files = await API.listConfigFiles()

  files.forEach(f => {
    const meta = FILE_META[f.file] || {}
    const li = document.createElement("li")

    li.className = "list-group-item list-group-item-action"
    li.innerHTML = `
      <div class="fw-semibold">${f.file}</div>
      <div class="small text-muted">
        ${meta.description || "Arquivo de configuração"}
      </div>
    `

    li.onclick = () => openFile(f.file)
    list.appendChild(li)
  })
}

/* ===============================
   OPEN FILE
================================ */

async function openFile(filename) {
  const editor = document.getElementById("editor")
  const name = document.getElementById("fileName")
  const desc = document.getElementById("fileDesc")
  const badge = document.getElementById("fileBadge")
  const content = document.getElementById("fileContent")
  const btnSave = document.getElementById("btnSave")
  const alertReadonly = document.getElementById("readonlyAlert")

  const meta = FILE_META[filename] || {
    description: "Arquivo do sistema",
    type: "config",
    readonly: false
  }

  const res = await API.readConfigFile(filename)

  // Header
  name.textContent = filename
  desc.textContent = meta.description

  badge.textContent = meta.type.toUpperCase()
  badge.className = `badge badge-${meta.type}`

  // Content
  content.value = res.content

  // Readonly logic
  content.disabled = meta.readonly
  btnSave.disabled = meta.readonly

  if (meta.readonly) {
    alertReadonly.classList.remove("d-none")
  } else {
    alertReadonly.classList.add("d-none")
  }

  editor.classList.remove("d-none")

  btnSave.onclick = async () => {
    await API.saveConfigFile(filename, content.value)
    alert("Arquivo salvo com sucesso")
  }
}

