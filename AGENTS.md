# AGENTS.md — tennis-score

> Documento principal de referencia para cualquier agente de IA que trabaje en este proyecto. Consultar y respetar antes de realizar modificaciones.

---

## 1. Descripción del proyecto

**tennis-score** es una aplicación web para gestionar jornadas, partidos, historial y marcadores de tenis (incluyendo seguimiento en vivo).

- **Producción (Firebase Hosting):** `https://tennis-score-jdm.web.app` (target `tennis-score-jdm` en proyecto `torneos-tenis-jdm`).

---

## 2. Contexto técnico y arquitectura

- **Stack:** React 19, Vite, Tailwind CSS, React Router (`react-router-dom`), Firebase (Firestore y Hosting).
- **Estructura principal (`src/`):**
  - `src/App.jsx` — Definición de rutas:
    - `/` → `Home`
    - `/nueva-jornada` → `Configuracion`
    - `/configurar-jornada` → `ConfigurarJornada`
    - `/jornada/:id` → `Jornada`
    - `/marcador` → `Marcador`
    - `/historial` → `Historial`
    - `/live/:id` → `Live`
  - `src/pages/` — Vistas principales.
  - `src/components/` — Componentes reutilizables.
  - `src/hooks/` — Hooks personalizados.
  - `src/firebase/` — Configuración y acceso a Firebase/Firestore.
- **Comandos:**
  - Desarrollo local: `npm run dev` (o `npm run dev -- --host` si se requiere acceso en red local).
  - Build de producción: `npm run build` (genera `dist/`).
  - Linter: `npm run lint`.
  - Despliegue a producción: `firebase deploy --only hosting:tennis-score-jdm` (despliega solo Hosting, sin tocar Firestore).

---

## 3. Reglas críticas del proyecto

⚠️ **Firestore compartido:** Este proyecto comparte Firestore (`torneos-tenis-jdm`) con `torneo-colores`, `tennis-score` y `torneo-americano`/`tennis-stats` (según corresponda). Las reglas e índices de Firestore se despliegan **SOLO** desde `torneo-colores`.
**NO agregues la sección `firestore` a `firebase.json`** — es intencional que no esté, para evitar sobrescribir las reglas compartidas.

- **Evitar dispersión de documentación:** No crear múltiples `.md` con reglas generales que dupliquen o contradigan este archivo. Solo crear documentación adicional si hay una necesidad técnica específica, referenciándola desde aquí.
- **Compatibilidad entre equipos:** El proyecto se trabaja desde distintos equipos (MacBook Air M1, M2, etc.). No asumir rutas absolutas ni configuraciones locales exclusivas.
- **Control de cambios remotos:** No hacer `git push` sin confirmación explícita del usuario.

---

## 4. Metodología de trabajo

- **Forma de trabajo:**
  - Revisar el contexto y estado actual antes de intervenir.
  - No rehacer trabajo existente sin justificación ni ampliar el alcance sin autorización.
  - No agregar funcionalidades, alertas o complejidad no solicitadas.
  - Priorizar cambios concretos aprovechando la estructura y tecnologías existentes.
- **Implementación:**
  - Cuando el alcance esté claro, ejecutar directamente sin planes extensos ni pedir confirmación por cada paso técnico ordinario.
  - Si existe una ambigüedad que cambie significativamente el resultado, hacer una sola pregunta concreta antes de proceder.
- **Pruebas y verificaciones:**
  - Proporcionales al cambio realizado (ej. levantar la app, verificar la funcionalidad modificada, revisar errores relevantes y confirmar que no se afectó lo relacionado).
- **Presentación de resultados:**
  - Resumen claro y directo al finalizar:
    - **Estado:** completado, parcialmente completado o bloqueado.
    - **Qué se hizo:** cambios concretos realizados.
    - **Resultado:** qué quedó funcionando o disponible.
    - **Pendiente:** únicamente si existe algo pendiente.

---

## 5. Estado actual y continuidad

- **Estado:** Aplicación funcional en local (`npm run dev`) y desplegada en `https://tennis-score-jdm.web.app`.
