// Pixel art for the cat's sky boat. One string per row, 32 characters wide. '.' is transparent.
// Characters are the cat's palette keys (see data/mascot.js): o rim, k indigo, w light, s shade, m matcha.
export const SHIP = { width: 32, height: 30, scale: 2, catX: 4, hullY: 17 };

export const HULL = [
  "...oooooooooooooooooooooooooo...",
  "..owwwwwwwwwwwwwwwwwwwwwwwwwwo..",
  ".okkkkkkkkkkkkkkkkkkkkkkkkkkkko.",
  "okkkkwwkkkkkwwkkkkkkwwkkkkkwwkko",
  "okkkkwwkkkkkwwkkkkkkwwkkkkkwwkko",
  "okssssssssssssssssssssssssssssko",
  ".okssssssssssssssssssssssssssko.",
  "..oookkkkkkkkkkkkkkkkkkkkkkkooo.",
  "......oooooooo....oooooooo......",
];

export const FLAME = [
  [
    ".........mm............mm.......",
    ".........mm............mm.......",
    "..........s..............s......",
  ],
  [
    ".........mm............mm.......",
    "..........s..............s......",
    "................................",
  ],
];
