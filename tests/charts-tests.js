(function runChartTests(root) {
  "use strict";

  const app = root.FileSimulator;
  const unitResults = document.getElementById("unit-results");
  const hotelResults = document.getElementById("hotel-results");

  function report(list, label, passed, detail) {
    const item = document.createElement("li");
    item.className = passed ? "pass" : "fail";
    item.textContent = `${passed ? "✓" : "×"} ${label}${detail ? ` — ${detail}` : ""}`;
    list.appendChild(item);
  }

  function summary(value, coverage, state) {
    return {
      reliableTotal: value,
      reliableCoveragePercentage: coverage,
      reliableStatistics: { mean: value, max: value },
      hasMissing: state === "partial",
      hasAmbiguity: state === "ambiguous"
    };
  }

  function group(key, value, state, boundary) {
    return {
      key,
      isBoundaryPartial: Boolean(boundary),
      measurements: {
        AE: summary(value, value === null ? null : 90, state),
        Q1: summary(value === null ? null : value / 10, value === null ? null : 90, state)
      },
      power: summary(value === null ? null : value * 2, value === null ? null : 90, state)
    };
  }

  function profile(period, value, state) {
    const minutes = (period - 1) * 15;
    const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
    const mins = String(minutes % 60).padStart(2, "0");
    return {
      period,
      startTime: `${hours}:${mins}:00`,
      power: summary(value, value === null ? null : 95, state)
    };
  }

  function fixture() {
    const months = Array.from({ length: 12 }, (_, index) => group(`2025-${String(index + 1).padStart(2, "0")}`, index === 5 ? null : 1000 + index, index === 0 ? "partial" : "complete", index === 0));
    const days = Array.from({ length: 365 }, (_, index) => group(`2025-${String(Math.floor(index / 31) + 1).padStart(2, "0")}-${String((index % 31) + 1).padStart(2, "0")}`, index === 115 ? null : 100 + index, index === 20 ? "ambiguous" : "complete", false));
    const average = Array.from({ length: 96 }, (_, index) => profile(index + 1, index === 30 ? null : 10 + index, "complete"));
    const weekday = Array.from({ length: 96 }, (_, index) => profile(index + 1, 20 + index, "complete"));
    const weekend = Array.from({ length: 96 }, (_, index) => profile(index + 1, index === 40 ? null : 30 + index, index === 40 ? "partial" : "complete"));
    const aggregations = { calendarMonthly: months, daily: days, averageProfile96: average, weekdayProfile96: weekday, weekendProfile96: weekend };
    Object.defineProperty(aggregations, "billingPeriods", { enumerable: true, get() { throw new Error("Acceso prohibido a billingPeriods"); } });
    const result = {
      status: "partial",
      capabilities: { activeEnergy: true, reactiveEnergy: true, intervalPowerDemand: true },
      aggregations
    };
    Object.defineProperty(result, "intervalSeries", { enumerable: true, get() { throw new Error("Acceso prohibido a intervalSeries"); } });
    return result;
  }

  function mountCanvases(models) {
    const host = document.getElementById("chart-fixture");
    host.innerHTML = '<p id="analysis-charts-error" hidden></p>' + models.map((model) => `<article class="chart-card"><canvas id="${model.canvasId}"></canvas><p class="chart-unavailable" hidden></p></article>`).join("");
  }

  class FakeChart {
    constructor(canvas, config) {
      this.canvas = canvas;
      this.config = config;
      this.destroyed = false;
      FakeChart.created.push(this);
    }
    destroy() { this.destroyed = true; }
  }
  FakeChart.created = [];

  function runUnitTests() {
    const result = fixture();
    let models;
    try {
      models = app.charts.models.build(result);
      report(unitResults, "No accede a intervalSeries ni a ciclos de facturación", true);
    } catch (error) {
      report(unitResults, "No accede a intervalSeries ni a ciclos de facturación", false, error.message);
      return;
    }
    report(unitResults, "Genera exactamente los seis gráficos aprobados", models.length === 6);
    report(unitResults, "Consume 12 meses, 365 días y perfiles de 96 períodos", models[0].labels.length === 12 && models[3].labels.length === 365 && models[4].labels.length === 96 && models[5].datasets.every((dataset) => dataset.values.length === 96));
    report(unitResults, "Usa potencia promedio existente para los perfiles", models[4].datasets[0].values[10] === result.aggregations.averageProfile96[10].power.reliableStatistics.mean);
    report(unitResults, "Mantiene los valores null sin interpolarlos", models[0].datasets[0].values[5] === null && models[4].datasets[0].values[30] === null && models[5].datasets[1].values[40] === null);
    report(unitResults, "Conserva estados parciales y ambiguos recibidos", models[0].datasets[0].states[0] === "partial" && models[3].datasets[0].states[20] === "ambiguous");
    report(unitResults, "Usa las etiquetas aprobadas", models[5].datasets[0].label === "Lunes a viernes" && models[5].datasets[1].label === "Sábados y domingos");

    mountCanvases(models);
    root.Chart = FakeChart;
    const rendered = app.charts.ui.render(models);
    report(unitResults, "Renderiza seis configuraciones sin transformar los valores", rendered && FakeChart.created.length === 6 && FakeChart.created[0].config.data.datasets[0].data === models[0].datasets[0].values);
    report(unitResults, "Impide unir visualmente los valores faltantes", FakeChart.created.every((chart) => chart.config.data.datasets.every((dataset) => dataset.spanGaps === false)));
    report(unitResults, "Configura gráficos responsivos", FakeChart.created.every((chart) => chart.config.options.responsive === true && chart.config.options.maintainAspectRatio === false));

    app.charts.ui.destroy();
    const noQ1 = fixture();
    noQ1.capabilities.reactiveEnergy = false;
    noQ1.aggregations.calendarMonthly.forEach((item) => { delete item.measurements.Q1; });
    const noQ1Models = app.charts.models.build(noQ1);
    mountCanvases(noQ1Models);
    FakeChart.created = [];
    app.charts.ui.render(noQ1Models);
    const q1Canvas = document.getElementById("chart-monthly-q1");
    report(unitResults, "Q1 ausente se presenta como no disponible", noQ1Models[1].available === false && q1Canvas.hidden && FakeChart.created.length === 5);
    app.charts.ui.destroy();
  }

  function protectedResult(result) {
    const aggregations = new Proxy(result.aggregations, {
      get(target, property, receiver) {
        if (property === "billingPeriods") throw new Error("El gráfico accedió a billingPeriods");
        return Reflect.get(target, property, receiver);
      }
    });
    return new Proxy(result, {
      get(target, property, receiver) {
        if (property === "intervalSeries") throw new Error("El gráfico accedió a intervalSeries");
        if (property === "aggregations") return aggregations;
        return Reflect.get(target, property, receiver);
      }
    });
  }

  document.getElementById("hotel-run").addEventListener("click", async () => {
    hotelResults.innerHTML = "";
    const file = document.getElementById("hotel-file").files[0];
    if (!file) {
      report(hotelResults, "Seleccionar Hotel La Esmeralda", false);
      return;
    }
    try {
      const importResult = await app.importer.processFile(file);
      const dataset = app.analysis.fromImportAnalysis(importResult);
      const result = app.analysis.analyze(dataset, { billingCycleStartDay: 1 });
      const models = app.charts.models.build(protectedResult(result));
      report(hotelResults, "Genera los seis gráficos desde AnalysisResult", models.length === 6);
      report(hotelResults, "Confirma 12 meses calendario", models[0].values === undefined && models[0].labels.length === 12 && models[1].labels.length === 12 && models[2].labels.length === 12);
      report(hotelResults, "Confirma 365 valores diarios", models[3].datasets[0].values.length === 365);
      report(hotelResults, "Confirma 96 períodos en cada perfil", models[4].datasets[0].values.length === 96 && models[5].datasets[0].values.length === 96 && models[5].datasets[1].values.length === 96);
      report(hotelResults, "Copia exactamente los valores calculados por el Motor", models[0].datasets[0].values.every((value, index) => value === result.aggregations.calendarMonthly[index].measurements.AE.reliableTotal) && models[4].datasets[0].values.every((value, index) => value === result.aggregations.averageProfile96[index].power.reliableStatistics.mean));
      report(hotelResults, "Conserva 116 faltantes AE y 116 faltantes Q1", result.coverage.measurements.AE.missingIntervalCount === 116 && result.coverage.measurements.Q1.missingIntervalCount === 116);
    } catch (error) {
      report(hotelResults, "Completar la integración", false, error.message || "error inesperado");
    }
  });

  runUnitTests();
})(globalThis);
