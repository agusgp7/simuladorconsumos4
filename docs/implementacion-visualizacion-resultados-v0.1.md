# Implementación de Visualización de Resultados v0.1

## Funcionalidades disponibles

Después de continuar con el análisis, el usuario dispone de:

1. consumo mensual AE en kWh;
2. energía reactiva mensual Q1 en kvarh;
3. potencia máxima mensual en kW;
4. consumo diario AE en kWh;
5. perfil promedio de 96 períodos en kW;
6. comparación de potencia promedio entre `Lunes a viernes` y `Sábados y domingos`.

Los períodos parciales y ambiguos se distinguen visualmente. Los valores ausentes no se interpolan. Las tablas y los detalles técnicos permanecen cerrados hasta que el usuario decide abrirlos.

## Archivos creados

- `css/charts.css`;
- `js/charts/chart-models.js`;
- `js/charts/charts-controller.js`;
- `js/charts/charts-ui.js`;
- `js/vendor/chart.umd.min.js`;
- `js/vendor/CHARTJS-LICENSE.md`;
- `tests/charts-tests.html`;
- `tests/charts-tests.js`;
- `docs/arquitectura-visualizacion-resultados-v0.1.md`;
- `docs/implementacion-visualizacion-resultados-v0.1.md`.

## Archivos modificados

- `index.html`: carga los recursos locales de gráficos y actualiza la versión visible;
- `css/results.css`: presenta tablas y trazabilidad en secciones opcionales cerradas;
- `js/results/results-ui.js`: agrega los contenedores de los seis gráficos y reorganiza la información secundaria;
- `js/results/results-controller.js`: entrega el mismo `AnalysisResult` al controlador de gráficos y destruye las instancias al descartar;
- `tests/results-tests.html` y `tests/results-tests.js`: extienden la regresión de la pantalla;
- `README.md`: actualiza alcance, estructura, pruebas y documentación.

## Módulos aprobados sin cambios

La comparación SHA-256 contra la entrega estable anterior confirmó que permanecen idénticos:

- `js/importer.js`;
- `js/parser.js`;
- `js/validator.js`;
- todos los archivos de `js/analysis/`;
- `js/app.js`.

## Verificación con Hotel La Esmeralda

La prueba local completa Importador → Motor → Modelos de gráficos confirmó:

- hoja `Measures` y `69.848` filas;
- `34.924` registros AE y `34.924` registros Q1;
- `116` faltantes AE y `116` faltantes Q1;
- hueco `2025-09-09 07:00` a `2025-09-10 12:00`;
- cambio de origen `PRIME → KAIFA`, conservado como hecho independiente;
- período `2025-06-01` a `2026-05-31`;
- `12` meses calendario en cada gráfico mensual;
- `365` valores en consumo diario;
- `96` valores en el perfil general;
- `96` valores para lunes a viernes;
- `96` valores para sábados y domingos.

La prueba protegió `intervalSeries` y `aggregations.billingPeriods` con accesos que lanzan una excepción. Los seis modelos se generaron sin acceder a esos campos. Después comparó uno a uno los valores de cada serie contra su campo de origen en `AnalysisResult`.

## Pruebas

- `tests/browser-tests.html`: importador y archivo real seleccionado manualmente;
- `tests/analysis-tests.html`: contrato y Motor;
- `tests/results-tests.html`: pantalla y secciones opcionales;
- `tests/charts-tests.html`: mapeo directo, valores `null`, estados, etiquetas, configuración responsiva, ausencia de Q1 e integración real.

La regresión automatizada local ejecutó `24` comprobaciones de importación, Motor e integración gráfica, todas aprobadas. También se verificó la sintaxis de todos los archivos JavaScript y la carga de Chart.js local `4.5.1`.

## Publicación

El ZIP completo de esta entrega debe descomprimirse en la raíz de:

`https://github.com/agusgp7/simuladorconsumos2`

`index.html` permanece como punto de entrada. GitHub Pages debe publicar desde la rama `main` y la carpeta `/ (root)`.

No se incluye Hotel La Esmeralda ni ningún archivo real de clientes.
