(function defineChartModels(root) {
  "use strict";

  const app = root.FileSimulator;
  app.charts = app.charts || {};

  function monthLabel(value) {
    const match = String(value || "").match(/^(\d{4})-(\d{2})$/);
    return match ? `${match[2]}/${match[1]}` : String(value || "");
  }

  function dayLabel(value) {
    const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return match ? `${match[3]}/${match[2]}` : String(value || "");
  }

  function timeLabel(value) {
    return String(value || "").slice(0, 5);
  }

  function stateFromSummary(summary, isBoundaryPartial) {
    if (!summary) return "missing";
    if (summary.hasAmbiguity) return "ambiguous";
    if (summary.hasMissing || isBoundaryPartial) return "partial";
    return "complete";
  }

  function monthlyMeasurement(result, magnitude, options) {
    const groups = result.aggregations.calendarMonthly;
    const summaries = groups.map((group) => group.measurements[magnitude] || null);
    return {
      id: options.id,
      canvasId: options.canvasId,
      title: options.title,
      type: "bar",
      unit: options.unit,
      available: Boolean(result.capabilities[options.capability]),
      labels: groups.map((group) => monthLabel(group.key)),
      datasets: [{
        label: options.datasetLabel,
        values: summaries.map((summary) => summary ? summary.reliableTotal : null),
        states: summaries.map((summary, index) => stateFromSummary(summary, groups[index].isBoundaryPartial)),
        coverage: summaries.map((summary) => summary ? summary.reliableCoveragePercentage : null)
      }]
    };
  }

  function monthlyPower(result) {
    const groups = result.aggregations.calendarMonthly;
    return {
      id: "monthly-power-max",
      canvasId: "chart-monthly-power-max",
      title: "Potencia máxima mensual",
      type: "line",
      unit: "kW",
      available: Boolean(result.capabilities.intervalPowerDemand),
      labels: groups.map((group) => monthLabel(group.key)),
      datasets: [{
        label: "Potencia máxima",
        values: groups.map((group) => group.power.reliableStatistics.max),
        states: groups.map((group) => stateFromSummary(group.power, group.isBoundaryPartial)),
        coverage: groups.map((group) => group.power.reliableCoveragePercentage)
      }]
    };
  }

  function dailyActiveEnergy(result) {
    const groups = result.aggregations.daily;
    return {
      id: "daily-ae",
      canvasId: "chart-daily-ae",
      title: "Consumo diario AE",
      type: "line",
      unit: "kWh",
      available: Boolean(result.capabilities.activeEnergy),
      labels: groups.map((group) => dayLabel(group.key)),
      datasets: [{
        label: "Consumo diario AE",
        values: groups.map((group) => group.measurements.AE.reliableTotal),
        states: groups.map((group) => stateFromSummary(group.measurements.AE, group.isBoundaryPartial)),
        coverage: groups.map((group) => group.measurements.AE.reliableCoveragePercentage)
      }]
    };
  }

  function profileDataset(profile, label) {
    return {
      label,
      values: profile.map((item) => item.power.reliableStatistics.mean),
      states: profile.map((item) => stateFromSummary(item.power, false)),
      coverage: profile.map((item) => item.power.reliableCoveragePercentage)
    };
  }

  function averageProfile(result) {
    const profile = result.aggregations.averageProfile96;
    return {
      id: "average-profile",
      canvasId: "chart-average-profile",
      title: "Perfil promedio diario",
      type: "line",
      unit: "kW",
      available: Boolean(result.capabilities.intervalPowerDemand),
      labels: profile.map((item) => timeLabel(item.startTime)),
      datasets: [profileDataset(profile, "Potencia promedio")]
    };
  }

  function weekdayWeekendProfile(result) {
    const weekday = result.aggregations.weekdayProfile96;
    const weekend = result.aggregations.weekendProfile96;
    return {
      id: "weekday-weekend-profile",
      canvasId: "chart-weekday-weekend-profile",
      title: "Lunes a viernes vs. sábados y domingos",
      type: "line",
      unit: "kW",
      available: Boolean(result.capabilities.intervalPowerDemand),
      labels: weekday.map((item) => timeLabel(item.startTime)),
      datasets: [
        profileDataset(weekday, "Lunes a viernes"),
        profileDataset(weekend, "Sábados y domingos")
      ]
    };
  }

  function build(result) {
    if (!result || result.status === "invalid-input" || !result.aggregations) return [];
    return [
      monthlyMeasurement(result, "AE", {
        id: "monthly-ae", canvasId: "chart-monthly-ae", title: "Consumo mensual AE",
        unit: "kWh", capability: "activeEnergy", datasetLabel: "Consumo AE"
      }),
      monthlyMeasurement(result, "Q1", {
        id: "monthly-q1", canvasId: "chart-monthly-q1", title: "Energía reactiva mensual Q1",
        unit: "kvarh", capability: "reactiveEnergy", datasetLabel: "Energía reactiva Q1"
      }),
      monthlyPower(result),
      dailyActiveEnergy(result),
      averageProfile(result),
      weekdayWeekendProfile(result)
    ];
  }

  app.charts.models = Object.freeze({ build, monthLabel, dayLabel, timeLabel, stateFromSummary });
})(globalThis);
