import { API } from "../api.js"

export async function renderPlayers(container) {
  container.innerHTML = `
    <h3 class="mb-4">Gerenciador de Jogadores</h3>
    <div id="playersContainer" class="small"></div>
  `

  await loadPlayers()
}

// =========================
// LOAD PLAYERS
// =========================
async function loadPlayers() {
  const wrapper = document.getElementById("playersContainer")
  wrapper.innerHTML = "Carregando jogadores..."

  try {
    const players = await API.listPlayers()

    if (!players.length) {
      wrapper.innerHTML = `
        <div class="alert alert-warning">
          Nenhum jogador encontrado.
        </div>
      `
      return
    }

    // Agrupar por clan
    const clans = {}
    const noClan = []

    players.forEach(p => {
      if (p.clan) {
        if (!clans[p.clan]) clans[p.clan] = []
        clans[p.clan].push(p)
      } else {
        noClan.push(p)
      }
    })

    wrapper.innerHTML = ""

    // Renderiza clans
    Object.keys(clans).sort().forEach(clanName => {
      wrapper.appendChild(
        createClanCard(`Clan: ${clanName}`, clans[clanName])
      )
    })

    // Renderiza jogadores sem clan
    if (noClan.length) {
      wrapper.appendChild(
        createClanCard("Sem Clan", noClan, true)
      )
    }

  } catch (e) {
    console.error(e)
    wrapper.innerHTML = `
      <div class="alert alert-danger">
        Erro ao carregar jogadores
      </div>
    `
  }
}

// =========================
// CLAN CARD
// =========================
function createClanCard(title, players, noClan = false) {
  const card = document.createElement("div")
  card.className = "card mb-3"

  card.innerHTML = `
    <div class="card-header fw-bold">
      ${title} <span class="text-muted">(${players.length})</span>
    </div>

    <div class="table-responsive">
      <table class="table table-dark table-sm mb-0 align-middle">
        <thead>
          <tr>
            <th>Jogador</th>
            <th>NetID</th>
            <th>Observação</th>
            <th>Status</th>
            <th style="width:140px"></th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>
    </div>
  `

  const tbody = card.querySelector("tbody")

  players.forEach(p => {
    const tr = document.createElement("tr")

    tr.innerHTML = `
      <td>${p.name}</td>
      <td class="text-warning">${p.netid}</td>
      <td>
        <input class="form-control form-control-sm comment-input"
               value="${p.comment || ""}"
               data-netid="${p.netid}"
               placeholder="Observação">
      </td>
      <td>
        ${
          p.online
            ? "<span class='text-success'>Online</span>"
            : "<span class='text-secondary'>Offline</span>"
        }
      </td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-info btn-edit">
          Salvar
        </button>
        ${
          !noClan
            ? `<button class="btn btn-sm btn-outline-danger btn-remove ms-1">
                 Remover
               </button>`
            : ""
        }
      </td>
    `

    // SALVAR
    tr.querySelector(".btn-edit").onclick = async () => {
      const commentInput = tr.querySelector(".comment-input")
      const comment = commentInput.value
      const clan = noClan ? prompt("Nome do Clan:") : title.replace("Clan: ", "")

      if (!clan) return

      try {
        await API.setPlayerClan(p.netid, clan, comment)
        await loadPlayers()
      } catch (e) {
        alert("Erro ao salvar jogador")
      }
    }

    // REMOVER CLAN
    if (!noClan) {
      tr.querySelector(".btn-remove").onclick = async () => {
        if (!confirm("Remover jogador do clan?")) return

        try {
          await API.removePlayerClan(p.netid)
          await loadPlayers()
        } catch {
          alert("Erro ao remover jogador")
        }
      }
    }

    tbody.appendChild(tr)
  })

  return card
}

