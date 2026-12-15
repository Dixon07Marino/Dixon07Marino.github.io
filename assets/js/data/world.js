// The tour building. Every section[data-module] gets one room, in page order, two rooms per floor.
// PLACES maps a module id to a prop. A module with no row gets the "sign" prop.
// Units are sprite pixels and y grows down. A prop rect is [x, y, width, height, color],
// measured from the floor under the room's center. A ledge is [x, y, width]: the cat can stand on it.
// { music: "kissaten" }

export const COLORS = {
  ink: "--text",
  line: "--border",
  wall: "--surface",
  fill: "--surface-2",
  soft: "--accent-soft",
  accent: "--accent",
  leaf: "--secondary",
  muted: "--muted",
  bg: "--bg",
};

export const LAYOUT = { width: 432, storey: 80, slab: 6, sky: 112, ground: 40, edge: 80, perFloor: 2, stairRun: 64, reach: 22 };

export const PLACES = {
  about: "bench",
  music: "kissaten",
  japan: "torii",
  learning: "shelf",
  projects: "workbench",
  stack: "pegboard",
  experience: "desk",
  contact: "mailbox",
};

export const PROPS = {
  bench: {
    rects: [
      [-18, -20, 36, 2, "ink"], [-16, -18, 2, 8, "ink"], [14, -18, 2, 8, "ink"],
      [-18, -11, 36, 3, "ink"], [-16, -8, 2, 8, "ink"], [14, -8, 2, 8, "ink"],
      [22, -8, 8, 8, "fill"], [21, -15, 10, 6, "leaf"], [24, -18, 4, 3, "leaf"],
    ],
    ledges: [[-18, -11, 36]],
  },
  kissaten: {
    rects: [
      [-30, -16, 36, 16, "fill"], [-31, -18, 38, 2, "ink"], [-26, -22, 14, 4, "ink"], [-24, -24, 10, 2, "accent"],
      [-4, -23, 4, 5, "wall"], [-4, -23, 4, 1, "ink"],
      [10, -46, 24, 2, "ink"], [12, -44, 2, 4, "ink"], [30, -44, 2, 4, "ink"],
      [14, -32, 16, 32, "accent"], [16, -35, 12, 3, "accent"], [17, -28, 10, 8, "soft"], [17, -15, 10, 1, "wall"], [17, -12, 10, 1, "wall"],
    ],
    ledges: [[-31, -18, 38], [10, -46, 24]],
  },
  torii: {
    rects: [
      [-24, -48, 48, 3, "ink"], [-21, -45, 42, 3, "accent"], [-15, -42, 3, 42, "accent"], [12, -42, 3, 42, "accent"],
      [-19, -35, 38, 3, "accent"], [-2, -42, 4, 7, "ink"], [-17, -2, 7, 2, "ink"], [10, -2, 7, 2, "ink"],
    ],
    ledges: [[-19, -35, 38], [-24, -48, 48]],
  },
  shelf: {
    rects: [
      [-28, -50, 30, 50, "fill"], [-28, -50, 30, 2, "ink"], [-28, -34, 30, 2, "ink"], [-28, -18, 30, 2, "ink"],
      [-25, -46, 3, 12, "accent"], [-21, -44, 3, 10, "leaf"], [-17, -46, 2, 12, "muted"], [-13, -45, 4, 11, "accent"], [-7, -42, 6, 3, "muted"],
      [-25, -30, 4, 12, "muted"], [-20, -29, 3, 11, "accent"], [-15, -30, 3, 12, "leaf"], [-10, -28, 6, 10, "soft"],
      [-25, -14, 6, 14, "accent"], [-17, -12, 3, 12, "muted"], [-12, -14, 4, 14, "leaf"],
      [10, -16, 16, 2, "ink"], [11, -14, 2, 14, "ink"], [23, -14, 2, 14, "ink"],
    ],
    ledges: [[-28, -50, 30], [10, -16, 16]],
  },
  workbench: {
    rects: [
      [-30, -18, 56, 3, "ink"], [-28, -15, 2, 15, "ink"], [22, -15, 2, 15, "ink"], [-28, -6, 52, 1, "line"],
      [-14, -34, 20, 13, "ink"], [-12, -32, 16, 9, "soft"], [-5, -21, 2, 3, "ink"],
      [12, -30, 2, 12, "muted"], [12, -31, 9, 2, "muted"], [18, -30, 5, 3, "accent"],
      [-26, -24, 6, 6, "fill"], [-27, -29, 8, 5, "leaf"],
    ],
    ledges: [[-30, -18, 56]],
  },
  pegboard: {
    rects: [
      [-26, -54, 40, 30, "fill"], [-26, -54, 40, 1, "line"], [-26, -25, 40, 1, "line"],
      [-21, -50, 2, 16, "muted"], [-23, -50, 6, 3, "muted"], [-12, -50, 8, 2, "accent"], [-9, -48, 2, 14, "accent"],
      [1, -50, 2, 18, "ink"], [6, -48, 3, 10, "leaf"],
      [6, -12, 22, 12, "accent"], [6, -12, 22, 1, "ink"], [13, -15, 8, 3, "ink"], [15, -14, 4, 1, "accent"],
    ],
    ledges: [[6, -12, 22]],
  },
  desk: {
    rects: [
      [-28, -20, 44, 3, "ink"], [-26, -17, 2, 17, "ink"], [12, -17, 2, 17, "ink"],
      [-18, -26, 16, 6, "muted"], [-18, -26, 16, 1, "ink"], [4, -25, 4, 5, "wall"], [4, -25, 4, 1, "ink"],
      [20, -16, 12, 3, "ink"], [29, -30, 3, 14, "ink"], [25, -13, 2, 13, "ink"], [21, -1, 10, 1, "ink"],
    ],
    ledges: [[-28, -20, 44], [20, -16, 12]],
  },
  mailbox: {
    rects: [
      [-2, -20, 4, 20, "ink"], [-10, -36, 20, 16, "accent"], [-10, -38, 20, 2, "ink"], [-6, -32, 12, 2, "ink"],
      [-6, -26, 12, 2, "wall"], [12, -32, 2, 10, "leaf"],
    ],
    ledges: [[-10, -38, 20]],
  },
  sign: {
    rects: [[-1, -26, 2, 26, "ink"], [-14, -40, 28, 14, "wall"], [-14, -40, 28, 1, "ink"], [-14, -27, 28, 1, "ink"]],
    ledges: [],
  },
};

// The secret: a cup on the music room shelf. The cat knocks it off.
export const CUP = { place: "music", x: 20, y: -50 };
