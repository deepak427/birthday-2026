/** Walking paths as polylines of [lat, lon] degrees. Painted onto the terrain. */
export const PATHS = [
  [[0, 0], [3, 18], [6, 34]], // neighborhood -> plaza
  [[6, 34], [0, 70], [-8, 100]], // plaza -> forest
  [[-8, 100], [-8, 140], [-6, 172]], // forest -> beach
  [[6, 34], [28, 48], [44, 58]], // plaza -> lookout
];
