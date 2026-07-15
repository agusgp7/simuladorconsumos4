# Arquitectura de Visualización de Resultados v0.1

## Estado y alcance

- Visualización de resultados: `v0.1`.
- Fuente exclusiva: `AnalysisResult/1.0`.
- Importador v0.2 y Motor v1: congelados y sin modificaciones.
- Plataforma: HTML5, CSS3 y JavaScript ES6+ sin compilación.
- Repositorio oficial: `https://github.com/agusgp7/simuladorconsumos2`.

Esta etapa representa seis series ya calculadas por el Motor. No agrega gráficos de tarifas, franjas Punta/Llano/Valle, eventos, reportes ni exportación.

## Flujo

```text
AnalysisResult/1.0
        ↓
chart-models.js
        ↓
ChartModel[]
        ↓
charts-controller.js
        ↓
charts-ui.js
        ↓
Chart.js
```

La visualización comienza cuando `results-controller.js` recibe el mismo objeto `AnalysisResult` que presenta la pantalla. El controlador de gráficos no recibe el archivo, el dataset normalizado ni filas individuales.

## Responsabilidades

### `js/charts/chart-models.js`

Adapta campos agregados de `AnalysisResult` al contrato simple que consume la librería gráfica:

- etiquetas ya ordenadas;
- valores en su unidad final;
- cobertura ya calculada;
- indicadores existentes de faltantes, ambigüedad y período de frontera.

Solo formatea etiquetas y selecciona campos. No accede a `intervalSeries`, no agrupa y no calcula sumas, promedios, máximos, potencia ni cobertura.

### `js/charts/charts-controller.js`

- conserva los modelos activos;
- coordina su creación y representación;
- destruye las instancias al descartar el análisis.

### `js/charts/charts-ui.js`

- transforma `ChartModel[]` en configuraciones de Chart.js;
- aplica colores según los indicadores de calidad recibidos;
- muestra unidades, cobertura y estado en la ayuda contextual;
- conserva `null` y configura `spanGaps: false`;
- destruye instancias anteriores antes de volver a representar.

No contiene reglas eléctricas ni agrega valores.

### `css/charts.css`

Define tarjetas, alturas, leyenda de calidad y desplazamiento horizontal. En pantallas pequeñas los gráficos se presentan en una columna y las series densas conservan un ancho mínimo dentro de un contenedor desplazable.

### Chart.js local

Se incluye Chart.js `4.5.1` en `js/vendor/chart.umd.min.js`, con su licencia MIT en `js/vendor/CHARTJS-LICENSE.md`. La copia local evita depender de una CDN y mantiene compatibilidad tanto con GitHub Pages como con la apertura directa de `index.html`.

## Mapeo de los seis gráficos

| Gráfico | Campo de `AnalysisResult` | Valor utilizado |
|---|---|---|
| Consumo mensual AE | `aggregations.calendarMonthly` | `measurements.AE.reliableTotal` |
| Energía reactiva mensual Q1 | `aggregations.calendarMonthly` | `measurements.Q1.reliableTotal` |
| Potencia máxima mensual | `aggregations.calendarMonthly` | `power.reliableStatistics.max` |
| Consumo diario AE | `aggregations.daily` | `measurements.AE.reliableTotal` |
| Perfil promedio de 96 períodos | `aggregations.averageProfile96` | `power.reliableStatistics.mean` |
| Lunes a viernes / sábados y domingos | `aggregations.weekdayProfile96` y `weekendProfile96` | `power.reliableStatistics.mean` |

Todos los perfiles se expresan en kW. Las dos categorías comparadas se llaman exactamente `Lunes a viernes` y `Sábados y domingos`; esta versión no interpreta feriados.

## Ausencias, parciales y ambigüedades

- Un valor `null` se entrega a Chart.js como `null`.
- `spanGaps: false` impide unir visualmente puntos separados por un valor ausente.
- No se interpola ni se reemplaza una ausencia por cero.
- `hasMissing` e `isBoundaryPartial` se presentan en ámbar.
- `hasAmbiguity` se presenta en rojo.
- Los valores completos utilizan el color principal.
- Si Q1 no está disponible, su tarjeta lo informa y no crea un gráfico vacío.

El estado es una representación de indicadores ya calculados; la capa gráfica no determina cobertura ni confiabilidad.

## Organización de la pantalla

La pantalla principal muestra primero estado, indicadores y gráficos. Las tablas extensas se agrupan bajo `Ver tablas de datos`; cobertura, huecos, duplicados, cambios de origen y advertencias quedan bajo `Ver detalles técnicos`. Ambos elementos son `details` cerrados por defecto.

## Compatibilidad y límites

- rutas relativas en todos los recursos;
- sin módulos ES, servidor, backend ni proceso de construcción;
- sin lectura de Excel desde los módulos de gráficos;
- sin acceso a `config`, `aggregations.billingPeriods` o `intervalSeries`;
- resúmenes mensuales exclusivamente de `aggregations.calendarMonthly`.
