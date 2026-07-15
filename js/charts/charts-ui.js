(function defineChartsUserInterface(root) {
  "use strict";

  const app = root.FileSimulator;
  app.charts = app.charts || {};
  const instances = new Map();

  const COLORS = Object.freeze({
    green: "#167451",
    greenFill: "rgba(22, 116, 81, 0.22)",
    blue: "#315d84",
    blueFill: "rgba(49, 93, 132, 0.18)",
    amber: "#c57914",
    red: "#b4232c",
    muted: "#9aa59e",
    grid: "rgba(101, 113, 105, 0.15)"
  });

  function stateColor(state, normalColor) {
    if (state === "ambiguous") return COLORS.red;
    if (state === "partial") return COLORS.amber;
    if (state === "missing") return COLORS.muted;
    return normalColor;
  }

  function formatValue(value, unit) {
    if (value === null || value === undefined || !Number.isFinite(value)) return "No disponible";
    return `${new Intl.NumberFormat("es-UY", { maximumFractionDigits: 2 }).format(value)} ${unit}`;
  }

  function stateLabel(state) {
    const labels = { complete: "Completo", partial: "Datos parciales", ambiguous: "Datos ambiguos", missing: "No disponible" };
    return labels[state] || "Estado no disponible";
  }

  function datasetConfig(model, dataset, index) {
    const primary = index === 0 ? COLORS.green : COLORS.blue;
    const fill = index === 0 ? COLORS.greenFill : COLORS.blueFill;
    const pointColors = dataset.states.map((state) => stateColor(state, primary));
    const common = {
      label: dataset.label,
      data: dataset.values,
      borderColor: primary,
      backgroundColor: model.type === "bar" ? pointColors : fill,
      pointBackgroundColor: pointColors,
      pointBorderColor: pointColors,
      borderWidth: 2,
      spanGaps: false,
      tension: 0.2,
      fill: false,
      _fileSimulatorStates: dataset.states,
      _fileSimulatorCoverage: dataset.coverage
    };
    if (model.type === "bar") {
      common.borderColor = pointColors;
      common.borderWidth = 1;
      common.borderRadius = 5;
    } else {
      common.pointRadius = dataset.states.map((state) => state === "complete" ? (model.id === "daily-ae" ? 0 : 2) : 4);
      common.pointHoverRadius = 5;
    }
    return common;
  }

  function chartOptions(model) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: model.datasets.length > 1, position: "bottom" },
        tooltip: {
          callbacks: {
            label(context) {
              return `${context.dataset.label}: ${formatValue(context.parsed.y, model.unit)}`;
            },
            afterLabel(context) {
              const state = context.dataset._fileSimulatorStates[context.dataIndex];
              const coverage = context.dataset._fileSimulatorCoverage[context.dataIndex];
              const coverageText = coverage === null || coverage === undefined
                ? "Cobertura: no disponible"
                : `Cobertura confiable: ${new Intl.NumberFormat("es-UY", { maximumFractionDigits: 2 }).format(coverage)} %`;
              return `${stateLabel(state)} · ${coverageText}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { autoSkip: true, maxTicksLimit: model.id === "daily-ae" ? 14 : 16, maxRotation: 0 }
        },
        y: {
          beginAtZero: true,
          grid: { color: COLORS.grid },
          title: { display: true, text: model.unit },
          ticks: { callback: (value) => new Intl.NumberFormat("es-UY", { maximumFractionDigits: 2 }).format(value) }
        }
      }
    };
  }

  function unavailable(model, canvas) {
    const card = canvas.closest(".chart-card");
    if (!card) return;
    const message = card.querySelector(".chart-unavailable");
    canvas.hidden = true;
    if (message) {
      message.hidden = false;
      message.textContent = `${model.title}: datos no disponibles.`;
    }
  }

  function render(models) {
    destroy();
    const error = document.getElementById("analysis-charts-error");
    if (!root.Chart) {
      if (error) {
        error.hidden = false;
        error.textContent = "No se pudo iniciar la biblioteca de gráficos.";
      }
      return false;
    }
    if (error) error.hidden = true;

    models.forEach((model) => {
      const canvas = document.getElementById(model.canvasId);
      if (!canvas) return;
      canvas.hidden = false;
      const card = canvas.closest(".chart-card");
      const message = card && card.querySelector(".chart-unavailable");
      if (message) message.hidden = true;
      if (!model.available) {
        unavailable(model, canvas);
        return;
      }
      const instance = new root.Chart(canvas, {
        type: model.type,
        data: {
          labels: model.labels,
          datasets: model.datasets.map((dataset, index) => datasetConfig(model, dataset, index))
        },
        options: chartOptions(model)
      });
      instances.set(model.id, instance);
    });
    return true;
  }

  function destroy() {
    instances.forEach((instance) => instance.destroy());
    instances.clear();
  }

  function getInstanceCount() {
    return instances.size;
  }

  app.charts.ui = Object.freeze({ render, destroy, getInstanceCount, formatValue, stateLabel, COLORS });
})(globalThis);
