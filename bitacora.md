# Bitácora de tennis-score

Historial cronológico. Las entradas nuevas se agregan al final.

## 2026-09-23

- `9efe738`: consolidación en el proyecto Firebase `torneos-tenis-jdm`.
- `d419049`: configuración de Hosting mediante el target `tennis-score-jdm`.
- `ebb8d03`: se documentó que las reglas e índices compartidos de Firestore
  se gestionan únicamente desde `torneo-colores`. Este repositorio configura
  Hosting y usa `jornadasScore` y `config/tennisScore_teams`.

## 2026-11-27

- `ddad158`: actualización de la arquitectura y metodología en AGENTS.md.
- `bb053d5`: actualización de la marca y del icono móvil a Tennis Score JDM.
- `e6f1b51`: mejoras en Jornada y Live para móvil, edición de jugadores
  y marcador por sets.

## 2026-12-16

- Auditoría de solo lectura en macOS: `main` limpio según la referencia local
  de `origin/main`, sin stashes listados. Se revisaron la documentación, el
  límite de Hosting y la portabilidad.
- Migración a Debian 13 x86_64: se actualizó la gobernanza y se registró el
  destino `/home/jdimartino/proyectos/tennis-score`. El plan contempla clonar
  `main` y verificar dependencias, lint y build con Node v24.24.0.
  Resultados de servidor pendientes de verificación al redactar esta entrada.
