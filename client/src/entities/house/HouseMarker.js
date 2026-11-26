import { Group, Mesh, MeshBasicMaterial, CylinderGeometry, DoubleSide, AdditiveBlending } from 'three';
import { createBear, createTurtle } from './markerFigures.js';

const BASE_Y = 3.75;

/**
 * Floating figure above the door:
 * teddy bear = open, waiting to be solved (waves at her)
 * turtle     = acquired (paddles slowly in little circles)
 * nothing    = not its day yet
 */
export class HouseMarker {
  constructor(beacon = false) {
    this.group = new Group();
    this.group.position.set(0, BASE_Y, -2.1);
    this.bear = createBear();
    this.turtle = createTurtle();
    this.turtle.scale.setScalar(1.15);
    this.group.add(this.bear, this.turtle);
    this.t = Math.random() * 10;

    if (beacon) {
      this.beacon = new Mesh(
        new CylinderGeometry(0.5, 0.9, 20, 16, 1, true),
        new MeshBasicMaterial({
          color: '#ff9ccf', transparent: true, opacity: 0.25, depthWrite: false,
          side: DoubleSide, blending: AdditiveBlending,
        }),
      );
      this.beacon.position.set(0, 10, 0);
      this.group.add(this.beacon);
    }
    this.setState('locked');
  }

  setState(state) {
    this.group.visible = state !== 'locked';
    this.bear.visible = state === 'available';
    this.turtle.visible = state === 'conquered';
    if (this.beacon) this.beacon.visible = state === 'available';
  }

  update(dt) {
    this.t += dt;
    const { t } = this;
    this.group.position.y = BASE_Y + Math.sin(t * 2) * 0.12;

    if (this.bear.visible) {
      this.bear.rotation.y = Math.sin(t * 0.9) * 0.35;
      this.bear.rotation.z = Math.sin(t * 2) * 0.06;
      this.bear.userData.wave.rotation.z = 2.3 + Math.sin(t * 7) * 0.45; // waving hello
    }
    if (this.turtle.visible) {
      const { head, legs } = this.turtle.userData;
      this.turtle.position.set(Math.sin(t * 0.8) * 0.35, 0, Math.cos(t * 0.8) * 0.35);
      this.turtle.rotation.y = t * 0.8 - Math.PI / 2; // head points along its little circle
      this.turtle.rotation.z = Math.sin(t * 1.6) * 0.08;
      head.rotation.x = Math.sin(t * 2.4) * 0.18;
      legs.forEach((leg, i) => (leg.rotation.y = Math.sin(t * 4 + (i % 2 ? Math.PI : 0)) * 0.5));
    }
    if (this.beacon) this.beacon.material.opacity = 0.2 + Math.sin(t * 2) * 0.06;
  }
}
