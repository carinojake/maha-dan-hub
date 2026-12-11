# Maha Dan Panpaph — Isolated 2.5D Game Runtime

**Project:** 《มหาแดนพันภพ: ผนึกกระบี่สะบั้นสวรรค์》  
**Phase:** Phase 1 — Technical Foundation  
**Status:** IN PROGRESS  
**Architecture decision:** Option A → B  
**Approved first hero for Phase 2:** Chen Xi  
**Canon conflicts:** HOLD — no Canon changes authorized

## 1. Isolation boundary

This directory is the proposed home for a separately developed game runtime. It must not modify or replace the existing Master Hub application.

- Do not edit Canon records, prisma/seed.ts, src/lib/tenActCanon.ts, or other Canon source files.
- Do not modify existing Act Slice clients, world-map data, API routes, database schema, or production application during the foundation stage unless a separate, explicit approval names the exact files and changes.
- Do not merge this runtime into main.
- Keep runtime dependencies and build configuration isolated from the root application.
- Preserve the approved ten-act campaign as read-only input. Repository Canon source remains authoritative; this document does not redefine it.

## 2. Approved architecture direction

The approved direction is **A → B**:

1. Establish an isolated runtime first.
2. Build and validate the 2.5D side-scrolling gameplay foundation independently.
3. Define an additive integration contract for the Master Hub.
4. Integrate only after runtime evidence and a separate integration approval.

Proposed implementation technologies (subject to compatibility and performance verification):

- React + TypeScript for the runtime shell and UI.
- Three.js for real-time 3D rendering.
- glTF/GLB for rigged characters, environment assets, and animation delivery.
- A custom 2.5D kinematic controller for side-scrolling movement and collision.
- Web Audio API for runtime audio playback.
- WebGL2 as the initial rendering target; capability detection and graceful failure are required.

No new dependency is added to the root package manifest by this charter.

## 3. Gameplay and camera constraints

- Target genre: 2.5D side-scrolling Action RPG.
- World environments and characters are intended to use 3D assets, presented through a controlled 2.5D camera.
- The runtime must not inherit the existing 360-degree/top-down movement behavior by accident.
- Movement, collision, grounding, attack, dodge, hit reaction, animation state, camera framing, and depth sorting must be independently testable.
- Do not claim a 60 FPS target is achieved until measured on the target MacBook Air M1 configuration.

## 4. Canon and content governance

- Canon C-001 through C-023 is read-only in this phase.
- The five reported Canon/map conflicts remain unresolved and on HOLD.
- Do not infer missing story, character relationships, powers, maps, or boss behavior.
- Phase 2's first hero is Chen Xi, as explicitly approved.
- Chen Xi's implementation must consume verified character data and approved assets; missing rigged assets are a tracked blocker, not permission to fabricate Canon details.

## 5. Phase 1 exit evidence

Phase 1 cannot be marked PASS until evidence is attached for all applicable checks:

1. Branch isolation: work is confined to feature/mdp-25d-game-runtime.
2. Root application and Canon files remain unchanged.
3. Runtime package/build boundary is isolated from the Master Hub root.
4. TypeScript and rendering foundation compile successfully in a reproducible environment.
5. WebGL2 capability detection and unsupported-device behavior are verified.
6. A minimal scene renders with deterministic camera framing.
7. Runtime cleanup prevents leaked animation loops, listeners, and GPU resources.
8. Target-device performance baseline is measured and recorded; no FPS claim without measurement.
9. Evidence includes exact commit SHA, commands, exit codes, and screenshots or logs.

If a check has not been run, report it as NOT RUN or BLOCKED, never PASS.

## 6. Current implementation status

- Repository audit: reported complete in Phase 0.
- User approval: received for Phase 1 and the A → B architecture.
- Isolated branch: created from the approved Phase 0 base commit.
- Runtime source code: not yet implemented.
- Runtime tests/build: not run.
- Production and Canon modifications: none authorized.
- Master Hub integration: not authorized.

## 7. Next implementation sequence

1. Inspect the current branch tree and confirm the isolation boundary.
2. Establish a standalone runtime package under this directory without changing root dependencies.
3. Add the minimal Three.js + TypeScript scene bootstrap and deterministic render loop.
4. Add capability checks and explicit resource cleanup.
5. Add automated foundation tests and run build/lint/test commands in a reproducible checkout.
6. Capture runtime evidence before requesting approval for the Chen Xi controller/character work in Phase 2.
