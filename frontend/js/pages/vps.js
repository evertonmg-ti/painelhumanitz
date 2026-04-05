import { API } from "../api.js"

let metricsInterval = null
let cpuChart, ramChart, diskChart, netChart
let lastNet = null

// =========================
// UTILS
// =========================
function formatNetRate(mbPerSec) {
  if (mbPerSec < 1) {
    return {
      value: (mbPerSec * 1024).toFixed(1),
      unit: "KB/s"
    }
  }

  return {
    value: mbPerSec.toFixed(2),
    unit: "MB/s"
  }
}

// =========================
// INIT CHARTS
// =========================
function initCharts() {
  const cpuCanvas = document.getElementById("cpuChart")
  const ramCanvas = document.getElementById("ramChart")
  const diskCanvas = document.getElementById("diskChart")
  const netCanvas = document.getElementById("netChart")

  if (!cpuCanvas || !ramCanvas || !diskCanvas || !netCanvas) return

  const baseOptions = {
    responsive: true,
    animation: false,
    plugins: {
      legend: { display: true }
    },
    scales: {
      x: {
        display: false   // ⛔ REMOVE HORÁRIOS
      }
    }
  }

  cpuChart = new Chart(cpuCanvas, {
    type: "line",
    data: { labels: [], datasets: [{ label: "CPU %", data: [], borderColor: "#22c55e", tension: 0.3 }] },
    options: {
      ...baseOptions,
      scales: {
        ...baseOptions.scales,
        y: { min: 0, max: 100 }
      }
    }
  })

  ramChart = new Chart(ramCanvas, {
    type: "line",
    data: { labels: [], datasets: [{ label: "RAM %", data: [], borderColor: "#38bdf8", tension: 0.3 }] },
    options: {
      ...baseOptions,
      scales: {
        ...baseOptions.scales,
        y: { min: 0, max: 100 }
      }
    }
  })

  diskChart = new Chart(diskCanvas, {
    type: "line",
    data: { labels: [], datasets: [{ label: "Disk %", data: [], borderColor: "#facc15", tension: 0.3 }] },
    options: {
      ...baseOptions,
      scales: {
        ...baseOptions.scales,
        y: { min: 0, max: 100 }
      }
    }
  })

  netChart = new Chart(netCanvas, {
    type: "line",
    data: {
      labels: [],
      datasets: [
        { label: "RX", data: [], borderColor: "#60a5fa", tension: 0.3 },
        { label: "TX", data: [], borderColor: "#f472b6", tension: 0.3 }
      ]
    },
    options: baseOptions
  })
}

// =========================
// UPDATE METRICS
// =========================
async function updateMetrics() {
  try {
    const m = await API.getMetrics()

    // ======================
    // CARDS
    // ======================
    document.getElementById("cpuVal").textContent = `${m.cpu}%`
    document.getElementById("ramVal").textContent = `${m.ram.percent}%`
    document.getElementById("diskVal").textContent = `${m.disk.percent}%`

    // ======================
    // CPU / RAM / DISK CHARTS
    // ======================
    cpuChart.data.labels.push("")
    cpuChart.data.datasets[0].data.push(m.cpu)

    ramChart.data.labels.push("")
    ramChart.data.datasets[0].data.push(m.ram.percent)

    diskChart.data.labels.push("")
    diskChart.data.datasets[0].data.push(m.disk.percent)

    ;[cpuChart, ramChart, diskChart].forEach(chart => {
      if (chart.data.labels.length > 20) {
        chart.data.labels.shift()
        chart.data.datasets[0].data.shift()
      }
      chart.update()
    })

    // ======================
    // NETWORK (DELTA)
    // ======================
    if (lastNet) {
      const interval = 5 // segundos

      const rxMb = (m.network.rx_mb - lastNet.rx_mb) / interval
      const txMb = (m.network.tx_mb - lastNet.tx_mb) / interval

      const rxFmt = formatNetRate(rxMb)
      const txFmt = formatNetRate(txMb)

      document.getElementById("rxVal").textContent = `${rxFmt.value} ${rxFmt.unit}`
      document.getElementById("txVal").textContent = `${txFmt.value} ${txFmt.unit}`

      netChart.data.labels.push("")
      netChart.data.datasets[0].data.push(rxMb)
      netChart.data.datasets[1].data.push(txMb)

      if (netChart.data.labels.length > 20) {
        netChart.data.labels.shift()
        netChart.data.datasets[0].data.shift()
        netChart.data.datasets[1].data.shift()
      }

      netChart.update()
    }

    lastNet = m.network

  } catch (e) {
    console.error("Erro ao atualizar métricas:", e)
  }
}

// =========================
// RENDER
// =========================
export function renderVPS(container) {
  container.innerHTML = `
    <h3 class="mb-4">🖥 VPS Monitor</h3>

    <div class="row g-3 mb-4">
      <div class="col-md-4">
        <div class="card p-3 text-center">
          <div class="metric" id="cpuVal">-</div>
          <div class="metric-label">CPU</div>
        </div>
      </div>

      <div class="col-md-4">
        <div class="card p-3 text-center">
          <div class="metric" id="ramVal">-</div>
          <div class="metric-label">RAM</div>
        </div>
      </div>

      <div class="col-md-4">
        <div class="card p-3 text-center">
          <div class="metric" id="diskVal">-</div>
          <div class="metric-label">Disk</div>
        </div>
      </div>
    </div>

    <div class="row g-3 mb-3">
      <div class="col-md-6">
        <div class="card p-3">
          <canvas id="cpuChart"></canvas>
        </div>
      </div>

      <div class="col-md-6">
        <div class="card p-3">
          <canvas id="ramChart"></canvas>
        </div>
      </div>
    </div>

    <div class="row g-3 mb-3">
      <div class="col-md-6">
        <div class="card p-3">
          <canvas id="diskChart"></canvas>
        </div>
      </div>

      <div class="col-md-6">
        <div class="card p-3">
          <div class="d-flex justify-content-between align-items-center mb-2 vps-chart-header">
            <strong>Network</strong>
            <div class="small text-muted">
              ⬇ <strong id="rxVal">-</strong> |
              ⬆ <strong id="txVal">-</strong>
            </div>
          </div>
          <canvas id="netChart"></canvas>
        </div>
      </div>
    </div>
  `

  initCharts()
  updateMetrics()
  metricsInterval = setInterval(updateMetrics, 5000)
}

