# Architecture

## Principles

1. **Files stay small** (< ~200 lines, enforced by ESLint `max-lines`). One responsibility per file.
2. **Systems, not god-classes.** `Game` owns a list of systems; each system has `init()`, `update(dt)`, `dispose()`.
3. **Data in `data/`, logic in `systems/`.** Quests, NPCs, biomes and palette entries are plain data.
4. **Sphere math lives in one place:** `client/src/math/sphere.js`. Everything else calls it.
5. **Decoupling through `EventBus`** (e.g. `quest:completed`, `dialogue:open`) instead of cross-imports.
6. **Shared protocol** in `shared/` is the single source of truth for network messages.

## Client folders (`client/src`)

| Folder       | Responsibility                                                              |
| ------------ | --------------------------------------------------------------------------- |
| `core/`      | `Game`, `Loop`, `Renderer`, `Input`, `EventBus`, `AssetLoader`, config      |
| `math/`      | Sphere gravity/tangent/alignment helpers, easing, random                    |
| `rendering/` | Toon material, color atlas (16x16), water/foam shader, GLSL files           |
| `world/`     | `Planet`, biome builders, foliage "blobs", props, world collision (BVH)     |
| `entities/`  | `Player`, `RemotePlayer`, `Npc`, shared `Character` base                    |
| `systems/`   | Gravity/movement, camera rig, interaction, quests, dialogue, emoji          |
| `net/`       | `NetClient` (WebSocket), snapshot interpolation                             |
| `ui/`        | DOM/GSAP UI: speech bubbles, customizer, emoji wheel                        |
| `audio/`     | `AudioManager`: music loop, spatial SFX                                     |
| `data/`      | `quests.js`, `npcs.js`, `biomes.js`, `palette.js`, `customization.js`       |
| `utils/`     | Small generic helpers (disposal, debounce, logger)                          |

## Frame flow

`Loop` (fixed-step physics 60 Hz, variable render) -> `Game.update(dt)` ->
`InputSystem` -> `MovementSystem` (tangent-plane move) -> `GravitySystem` (snap to surface via BVH, align up) ->
`CameraRig` -> `NetworkSystem` (send state, interpolate remotes) -> `Renderer.render()`.

## Sphere rules

- Planet center is `(0,0,0)`. `up = normalize(position)`.
- Movement input is projected on the tangent plane (`projectOnTangent`).
- Grounding: raycast from `position + up*h` toward center against the planet BVH.
- Character orientation: quaternion from `up` + desired forward, never Euler angles.

## Rendering

- Every material samples the **16x16 color atlas**. Meshes carry UVs pointing at a swatch cell; see `rendering/colorAtlas.js` (`swatchUV(index)`).
- Mood changes (day/dusk) swap the atlas texture or its uniform palette, not materials.
- Toon shader: stepped N·L ramp, warm light / cool shadow tint, optional rim.

## Networking

- WebSocket JSON (swap to binary later if needed). Types in `shared/src/protocol.js`.
- Client sends own state ~10-15 Hz (`position`, `quaternion`, `anim`). Server relays to the room.
- Server is authoritative for room membership and customization only; no anti-cheat needed for a cozy game.
- Remote players are interpolated ~100 ms behind.

## Assets

See `client/public/assets/README.md`. Models are glTF/GLB, Draco/meshopt compressed; audio is OGG/MP3.
