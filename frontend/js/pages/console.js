import { FitAddon } from "https://cdn.jsdelivr.net/npm/xterm-addon-fit/+esm"
import { SearchAddon } from "https://cdn.jsdelivr.net/npm/xterm-addon-search/+esm"

let term = null
let socket = null
let fitAddon = null
let searchAddon = null

export function renderConsole(container) {
  container.innerHTML = `
    <h3 class="mb-3">💻 Console</h3>

    <!-- SEARCH BAR -->
    <div class="card p-2 mb-2">
      <div class="d-flex gap-2 align-items-center">
        <input id="consoleSearch"
               type="text"
               class="form-control form-control-sm"
               placeholder="Buscar no console..." />

        <button id="searchPrev" class="btn btn-sm btn-outline-light">⬆</button>
        <button id="searchNext" class="btn btn-sm btn-outline-light">⬇</button>
        <button id="searchClear" class="btn btn-sm btn-outline-light">✖</button>
      </div>
    </div>

    <!-- TERMINAL -->
    <div class="card">
      <div id="terminal" style="height: 500px;"></div>
    </div>
  `

  initTerminal()
  connectSocket()   // ✅ AGORA O LOG FUNCIONA
}

function initTerminal() {
  term = new Terminal({
    theme: {
      background: "#020617",
      foreground: "#e5e7eb"
    },
    fontSize: 13,
    scrollback: 5000
  })

  fitAddon = new FitAddon()
  searchAddon = new SearchAddon()

  term.loadAddon(fitAddon)
  term.loadAddon(searchAddon)

  term.open(document.getElementById("terminal"))
  fitAddon.fit()

  bindSearchEvents()

  // Resize automático
  window.addEventListener("resize", () => {
    fitAddon.fit()
  })
}

function bindSearchEvents() {
  const input = document.getElementById("consoleSearch")
  const nextBtn = document.getElementById("searchNext")
  const prevBtn = document.getElementById("searchPrev")
  const clearBtn = document.getElementById("searchClear")

  input.addEventListener("input", () => {
    if (input.value.trim()) {
      searchAddon.findNext(input.value, {
        caseSensitive: false,
        incremental: true
      })
    }
  })

  nextBtn.onclick = () => {
    if (input.value) searchAddon.findNext(input.value)
  }

  prevBtn.onclick = () => {
    if (input.value) searchAddon.findPrevious(input.value)
  }

  clearBtn.onclick = () => {
    input.value = ""
    searchAddon.clearDecorations()
  }
}

function connectSocket() {
  if (socket) socket.close()

  socket = new WebSocket(
    `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/console`
  )

  socket.onopen = () => {
    term.writeln("🟢 Conectado ao console...\r")
  }

  socket.onmessage = (event) => {
    term.write(event.data.replace(/\n/g, "\r\n"))
  }

  socket.onclose = () => {
    term.writeln("\r\n🔴 Conexão encerrada.\r")
  }

  socket.onerror = () => {
    term.writeln("\r\n❌ Erro no WebSocket\r")
  }
}

