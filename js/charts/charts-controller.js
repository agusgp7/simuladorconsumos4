(function defineChartsController(root) {
  "use strict";

  const app = root.FileSimulator;
  app.charts = app.charts || {};
  let currentModels = [];

  function render(result) {
    currentModels = app.charts.models.build(result);
    return app.charts.ui.render(currentModels);
  }

  function clear() {
    app.charts.ui.destroy();
    currentModels = [];
  }

  function getCurrentModels() {
    return currentModels;
  }

  app.charts.controller = Object.freeze({ render, clear, getCurrentModels });
})(globalThis);
