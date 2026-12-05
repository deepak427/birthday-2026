import { Scene, PerspectiveCamera, Color } from 'three';
import { config } from './config.js';
import { createRenderer, bindResize } from './Renderer.js';
import { Loop } from './Loop.js';
import { Input } from './Input.js';
import { Planet } from '@/world/Planet.js';
import { Player } from '@/entities/Player.js';
import { latLonToDir } from '@/math/sphere.js';
import { SPAWN } from '@/data/biomes.js';
import { MovementSystem } from '@/systems/MovementSystem.js';
import { CameraRig } from '@/systems/CameraRig.js';
import { LightingSystem } from '@/systems/LightingSystem.js';
import { DayNightSystem } from '@/systems/DayNightSystem.js';
import { HouseSystem } from '@/systems/HouseSystem.js';
import { CompanionSystem } from '@/systems/CompanionSystem.js';
import { BirthdaySystem } from '@/systems/BirthdaySystem.js';
import { SparkleBurst } from '@/fx/SparkleBurst.js';
import { AudioManager } from '@/audio/AudioManager.js';
import { InteriorView } from '@/interior/InteriorView.js';
import { InteriorSession } from '@/flow/InteriorSession.js';
import { Encounter } from '@/flow/Encounter.js';
import { Joystick } from '@/ui/Joystick.js';
import { ActionButtons } from '@/ui/ActionButtons.js';
import { Prompt } from '@/ui/Prompt.js';
import { Fade } from '@/ui/Fade.js';
import { Hud } from '@/ui/Hud.js';
import { BoardPuzzle } from '@/interior/BoardPuzzle.js';
import { LetterPanel } from '@/ui/LetterPanel.js';
import { StoryPlayer } from '@/story/StoryPlayer.js';

/** Composition root: builds both scenes (world + house interior) and wires systems together. */
export class Game {
  constructor(canvas) {
    const ui = document.getElementById('ui');
    this.renderer = createRenderer(canvas);
    this.scene = new Scene();
    this.scene.background = new Color(config.sky);
    this.camera = new PerspectiveCamera(config.camera.fov, 1, 0.1, 500);
    this.input = new Input(canvas);
    this.unbindResize = bindResize(this.renderer, this.camera);
    if (Joystick.isNeeded()) new Joystick(ui, this.input);

    this.planet = new Planet();
    this.player = new Player();
    this.scene.add(this.planet.object);
    this.planet.placeEntity(this.player.object, latLonToDir(SPAWN.lat, SPAWN.lon), { yaw: 0 });
    this.sparkles = new SparkleBurst(this.scene);

    this.#buildSystems(ui);

    this.view = 'world';
    this.loop = new Loop({
      step: 1 / config.physicsHz,
      update: (dt) => this.#update(dt),
      render: () => {
        if (this.view === 'world') this.renderer.render(this.scene, this.camera);
        else if (this.view === 'story') this.story.render(this.renderer);
        else this.interior.render(this.renderer);
      },
    });
  }

  #buildSystems(ui) {
    const { input, planet, player, camera, scene } = this;
    const audio = (this.audio = new AudioManager());
    const prompt = new Prompt(ui);
    const fade = new Fade(ui);
    const hud = new Hud(ui);
    const buttons = new ActionButtons(ui, input);
    this.interior = new InteriorView();
    this.story = new StoryPlayer({ game: this, audio, ui }); // day 10, after the letter
    const camRig = new CameraRig(camera, player, input, planet);

    const session = new InteriorSession({
      view: this.interior,
      puzzle: new BoardPuzzle(this.interior, audio, this.renderer.domElement),
      letter: new LetterPanel(ui, input),
      audio, input, prompt, buttons, story: this.story,
    });
    const encounter = new Encounter({
      game: this, planet, player, camRig, input, fade, audio, prompt, session, hud,
      scene, sparkles: this.sparkles,
    });

    const houses = new HouseSystem({ planet, player, input, prompt, hud, encounter });
    const companion = new CompanionSystem({
      planet, player, input, prompt, buttons, camRig, fade, audio, sparkles: this.sparkles, houses,
    });

    // Order matters: movement -> him -> houses -> camera -> lighting -> world animation.
    this.systems = [
      new MovementSystem(player, planet, input, camera),
      new BirthdaySystem({ player, companion, audio, planet, scene }),
      companion,
      houses,
      camRig,
      new LightingSystem(camera, player),
      new DayNightSystem({ scene, camera, player, planet }),
      this.sparkles,
      planet,
    ];
  }

  setView(name) {
    this.view = name;
  }

  #update(dt) {
    if (this.view === 'world') this.systems.forEach((s) => s.update(dt));
    else if (this.view === 'story') this.story.update(dt);
    else this.interior.update(dt);
  }

  /** Compiles shaders for the world and the room up front, so nothing stutters later. */
  warmUp() {
    this.renderer.compile(this.scene, this.camera);
    this.renderer.compile(this.interior.scene, this.interior.camera);
  }

  start() {
    this.systems.forEach((s) => s.init?.());
    this.loop.start();
  }

  dispose() {
    this.loop.stop();
    this.systems.forEach((s) => s.dispose?.());
    this.input.dispose();
    this.unbindResize();
    this.renderer.dispose();
  }
}
