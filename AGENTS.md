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

## Autorización por niveles (0–6)

El nivel predeterminado es **0**. Confirma el alcance autorizado antes de
actuar. La autorización explícita para una acción no se extiende a otras
acciones, repositorios, ambientes ni despliegues.

| Nivel | Alcance |
| --- | --- |
| 0 | Investigación de solo lectura: inventario, estado y diagnóstico sin escrituras. |
| 1 | Ediciones locales y reversibles dentro del alcance autorizado. |
| 2 | Verificación local o en el entorno autorizado: dependencias, lint, pruebas y builds. |
| 3 | Preparar y crear commits con aprobación explícita; agregar solo archivos autorizados. |
| 4 | Hacer push con aprobación explícita para repositorio, remoto y rama; nunca forzar. |
| 5 | Desplegar Hosting con aprobación explícita para el proyecto y el sitio. |
| 6 | Desplegar Functions o cambiar reglas/índices compartidos de Firestore. Cada cambio o despliegue requiere aprobación explícita y alcance propio. |

Los despliegues se limitan al recurso aprobado. Antes de operar en otro
equipo, confirma el servidor, la ruta y las operaciones autorizadas.

### Stop-loss de dos intentos

Realiza como máximo dos intentos por comando u operación. Si el primero
falla, revisa la causa antes de repetir. Si el segundo falla, o existe un
bloqueo que impide seguir dentro del alcance, detente y reporta el comando,
el error y el estado resultante. Omite valores de credenciales del reporte.

### Bitácora

[bitacora.md](bitacora.md) es el historial cronológico del proyecto. Agrega
entradas fechadas al final con el cambio, su referencia y la verificación
realizada. Conserva todas las entradas anteriores; registra correcciones y
resultados pendientes mediante nuevas entradas.

## Entorno Debian `servidor`

- Checkout: `/home/jdimartino/proyectos/tennis-score`.
- Debian 13 x86_64. Carga nvm y selecciona Node v24.24.0.
- Instala las dependencias con `npm ci`. Antes de cualquier despliegue de
  Hosting, exige que `npm run lint` y `npm run build` pasen y verifica
  `dist/`. El destino de Hosting es `tennis-score-jdm`.
- Mantén `firebase.json` sin bloque `firestore`. Las reglas e índices de
  `torneos-tenis-jdm` son responsabilidad exclusiva de `torneo-colores`.
