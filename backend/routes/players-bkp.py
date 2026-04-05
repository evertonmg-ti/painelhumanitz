import { API } from "../api.js"

export async function renderPlayers(container) {
  container.innerHTML = `
    <h3 class="mb-4"> 🎮Gerenciador de Jogadores</h3>
    <div id="playersContainer"></div>
  `

  await loadPlayers()
}

async function loadPlayers() {
  const wrapper = document.getElementById("playersContainer")
  wrapper.innerHTML = "⏳ Carregando jogadores..."

  try {
    const players = await API.listPlayers()

    const clans = {}
    const noClan = []

    // =========================
    // AGRUPA JOGADORES
    // =========================
    players.forEach(p => {
      if (p.clan) {
        if (!clans[p.clan]) clans[p.clan] = []
        clans[p.clan].push(p)
      } else {
        noClan.push(p)
      }
    })

    wrapper.innerHTML = ""

    // =========================
    // CLANS
    // =========================
    Object.keys(clans).sort().forEach(clanName => {
      wrapper.appendChild(
        createClanCard(`📦 Clan: ${clanName}`, clans[clanName])
      )
    })

    // =========================
    // SEM CLAN
    // =========================
    if (noClan.length) {
      wrapper.appendChild(
        createClanCard("👤 Jogadores sem Clan", noClan, true)
      )
    }

  } catch (e) {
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
  card.className = "card mb-4"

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
            ${noClan ? "" : "<th>Observação</th>"}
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
    tr.style.fontSize = "0.85rem"

    tr.innerHTML = `
      <td>${p.name}</td>
      <td class="text-warning">${p.netid}</td>
      ${noClan ? "" : `
        <td>
          <input class="form-control form-control-sm"
                 value="${p.comment || ""}"
                 placeholder="Observação"
                 data-netid="${p.netid}">
        </td>
      `}
      <td>
        ${p.online
          ? "<span class='text-success'>🟢 Online</span>"
          : "<span class='text-secondary'>⚫ Offline</span>"
        }
      </td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-info">
          ✏ Editar
        </button>
      </td>
    `

    tr.querySelector("button").onclick = () => openEdit(p)
    tbody.appendChild(tr)
  })

  return card
}

// =========================
// INLINE EDIT
// =========================
function openEdit(player) {
  const clan = prompt("Clan:", player.clan || "")
  if (clan === null) return

  const comment = prompt("Observação:", player.comment || "")

  savePlayer(player.netid, clan, comment)
}

async function savePlayer(netid, clan, comment) {
  try {
    await API.savePlayer({
      netid,
      clan,
      comment
    })

    await loadPlayers()

  } catch (e) {
    alert("Erro ao salvar jogador")
  }
}

