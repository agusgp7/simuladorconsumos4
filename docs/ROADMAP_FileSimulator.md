# FileSimulator - Roadmap Oficial

**Versión:** 1.0  
**Estado:** Activo  
**Repositorio oficial:** https://github.com/agusgp7/simuladorconsumos2

---

# Visión del proyecto

FileSimulator tiene como objetivo convertirse en una plataforma profesional de análisis energético.

No será únicamente un visor de Excel ni un conjunto de gráficos.

La arquitectura debe permitir evolucionar hacia:

- análisis de consumos;
- simulación tarifaria;
- generación de informes;
- optimización energética;
- inteligencia artificial.

Todas las futuras implementaciones deberán respetar esta visión.

---

# Principios arquitectónicos

Toda la aplicación gira alrededor de una única fuente de verdad:

Excel
↓
Importador
↓
NormalizedDataset
↓
Motor de Análisis
↓
AnalysisResult
↓
Interfaz
↓
Gráficos
↓
Reportes
↓
Simulador de tarifas
↓
IA

La interfaz nunca deberá recalcular información.

Todos los cálculos deberán realizarse exclusivamente dentro del Motor de Análisis.

---

# Reglas permanentes

Siempre mantener:

- Procesamiento completamente local.
- Compatibilidad con GitHub Pages.
- Apertura directa mediante index.html.
- Sin Node.js.
- Sin npm.
- Sin Vite.
- Sin React.
- Sin TypeScript.
- Sin servidor.
- Sin backend.

La arquitectura deberá permanecer modular.

Cada módulo tendrá una única responsabilidad.

---

# Roadmap

---

## v0.2 — Importador ✅

Estado: Completado.

Incluye:

- Importación Excel UTE.
- Validaciones.
- Normalización.
- Control de calidad.
- Huecos.
- Duplicados.
- Cambios de origen.
- Dataset normalizado.

---

## v0.3 — Motor de Análisis ✅

Estado: Completado.

Incluye:

- AnalysisResult.
- Estadísticas.
- Agrupaciones.
- Potencia.
- Cobertura.
- Calidad.
- Perfiles de 96 períodos.

---

## v0.4 — Dashboard inicial 🔄

Objetivo:

Transformar AnalysisResult en un dashboard visual.

Incluye:

- Indicadores principales.
- Consumo mensual.
- Reactiva mensual.
- Potencia máxima.
- Consumo diario.
- Perfil promedio.
- Comparación:
  - Lunes a viernes.
  - Sábados y domingos.

Las tablas y detalles técnicos permanecerán ocultos por defecto.

---

## v0.5 — Dashboard avanzado

Agregar nuevos análisis.

Ejemplos:

- Heatmap anual.
- Heatmap semanal.
- Heatmap horario.
- Curva de duración de carga.
- Histograma.
- Distribución horaria.
- Ranking de días.
- Ranking de meses.
- Ranking de demandas.
- Perfil por día de la semana.
- Perfil por estación.
- Consumo acumulado.
- Comparaciones.

El objetivo es convertir FileSimulator en una herramienta de exploración de datos.

---

## v0.6 — Panel de filtros

Implementar un panel de filtros que permita:

- Desde / Hasta.
- Año completo.
- Mes.
- Semana.
- Día.
- Horario.
- Solo AE.
- Solo Q1.
- Solo días completos.
- Lunes a viernes.
- Sábados y domingos.
- Feriados (cuando exista el módulo correspondiente).

Todos los gráficos deberán responder automáticamente al nuevo AnalysisResult.

Nunca recalcular desde la interfaz.

---

## v0.7 — Eventos inteligentes

Detección automática de:

- Saltos.
- Consumos bajos.
- Consumos altos.
- Días atípicos.
- Potencias sospechosas.
- Cambios de comportamiento.

---

## v0.8 — Comparaciones

Permitir comparar:

- Período vs período.
- Mes vs mes.
- Año vs año.
- Archivo vs archivo.

---

## v0.9 — Exportaciones

Implementar:

- PDF Ejecutivo.
- PDF Técnico.
- Excel.
- CSV.
- Imágenes de gráficos.

Todos los reportes deberán generarse utilizando exclusivamente AnalysisResult.

---

## v1.0 — Plataforma estable

Versión pública estable.

Con:

- Dashboard.
- Filtros.
- Gráficos.
- Reportes.
- Exportaciones.
- Documentación.

---

## v2.0 — Simulador de tarifas

Integrar el simulador tarifario desarrollado previamente.

Objetivo:

Importar Excel
↓

Analizar consumo
↓

Simular tarifas
↓

Comparar resultados
↓

Recomendar la mejor tarifa

Toda la información deberá provenir del mismo AnalysisResult.

---

## v2.1 — Comparador tarifario

Mostrar:

- Costo anual.
- Costo mensual.
- Comparaciones.
- Ranking.
- Ahorro.
- Porcentaje de ahorro.

---

## v2.2 — Configuración tarifaria

Incorporar:

- Feriados.
- Horarios.
- Versiones tarifarias.
- Configuración independiente de reglas.

Las reglas no deberán quedar codificadas dentro del motor.

---

## v2.5 — Optimización energética

Incorporar recomendaciones automáticas.

Ejemplos:

- Potencia contratada recomendada.
- Horarios a desplazar.
- Picos evitables.
- Potencial de ahorro.

---

## v3.0 — Multiarchivo

Analizar simultáneamente:

- varios años;
- varios clientes;
- varias sucursales;
- varios medidores.

---

## v3.5 — Benchmark

Comparación entre clientes.

Rankings.

Indicadores.

Estadísticas.

---

## v4.0 — Plataforma de gestión energética

Integrar todos los módulos.

---

## v5.0 — Inteligencia Artificial

Permitir consultas como:

- ¿Por qué aumentó el consumo?
- ¿Cuál fue el mayor pico?
- ¿Qué cambió respecto al año pasado?
- ¿Qué tarifa conviene?

---

## v6.0 — Plataforma energética completa

Integración final de:

- FileSimulator.
- Simulador de tarifas.
- Reportes.
- IA.
- Comparaciones.
- Base histórica.

---

# Filosofía del proyecto

Antes de agregar nuevas funcionalidades deberá priorizarse:

1. Arquitectura.
2. Calidad de los datos.
3. Exactitud de los cálculos.
4. Escalabilidad.
5. Experiencia de usuario.

Nunca sacrificar la calidad de la arquitectura por implementar funcionalidades rápidas.

---

# Objetivo final

Que un asesor energético pueda realizar el siguiente flujo:

Importar Excel

↓

Obtener automáticamente:

- Dashboard.
- Análisis.
- Comparaciones.
- Recomendaciones.
- Simulación tarifaria.

↓

Generar un informe profesional en PDF.

↓

Entregar el resultado al cliente.

Sin utilizar Excel para realizar cálculos manuales.

---

Este documento representa la visión oficial del proyecto y deberá utilizarse como referencia para planificar todos los futuros sprints de desarrollo.
