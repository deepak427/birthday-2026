# Roadmap

Each milestone ends with something playable.

1. **Sphere sandbox**: renderer, loop, flat-color sphere, player capsule walking with gravity and alignment, orbit camera.
2. **Look**: color atlas, toon shader, outline/shadow tuning, foliage blob mesh, water shader on a test patch.
3. **World**: BVH collision on the real planet mesh, build the 7 biomes (`world/biomes/`), props placement from data.
4. **NPCs and dialogue**: interaction system, 3D speech bubbles (GSAP), NPC data.
5. **Quests**: ~5 delivery quests from `data/quests.js`; landmark-based hints, no waypoints.
6. **Audio**: lo-fi loop, spatial footsteps/NPC sounds.
7. **Multiplayer**: rooms, state sync, remote players, customization (hair/top/bottom/shoes), emoji reactions.
8. **Polish and ship**: loading screen, perf budget (draw calls, ~5-6 MB download), mobile controls, deploy.

## Budgets

- Initial download ~5-6 MB. Draw calls < 150. Use instancing for trees, fences, gravestones.
- 60 fps on integrated GPUs. Cap pixel ratio at 2.

## Deployment

- Client: static host (Netlify/Cloudflare Pages). Server: any Node host with WebSocket support; set `VITE_WS_URL`.
