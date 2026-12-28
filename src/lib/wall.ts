/**
 * The visitor wall: every registered visit lays one brick, from the bottom row up, and the
 * bricks slowly reveal a picture. A full wall starts the next picture.
 * Letters: "." background, g gold, c cream, w light, k ink, m mountain, s sun.
 */
export const WALL_COLS = 18;
export const WALL_ROWS = 12;
export const WALL_SIZE = WALL_COLS * WALL_ROWS;

export const MURALS = [
  {
    title: "قلعة بين الجبال",
    rows: [
      "..................",
      "..............ss..",
      ".....g.......ssss.",
      ".....gg.......ss..",
      "...c.c.c..........",
      "...ccccc.......m..",
      "...cckcc...m..mmm.",
      "...ccccc..mmmmmmmm",
      "c.ccccccc.c.cmmmmm",
      "cccccccccccccmmmmm",
      "cckccckkccckccmmmm",
      "cccccckkccccccmmmm",
    ],
  },
  {
    title: "الفكرة تضيء",
    rows: [
      "..g....gggg....g..",
      "...g..gwwwwg..g...",
      ".....gwwggwwg.....",
      ".gg..gwgwwgwg..gg.",
      ".....gwwggwwg.....",
      "......gwggwg......",
      "...g..gwggwg..g...",
      "..g....gggg....g..",
      ".......kkkk.......",
      ".......cccc.......",
      "........kk........",
      "mmmmmmmmmmmmmmmmmm",
    ],
  },
] as const;

export function wallState(visitors: number) {
  const wall = visitors > 0 ? Math.floor((visitors - 1) / WALL_SIZE) : 0;
  const laid = Math.max(0, visitors - wall * WALL_SIZE);
  return { wall, laid, remaining: WALL_SIZE - laid, mural: MURALS[wall % MURALS.length]! };
}

/** Visitor number that lays the brick at a row (from the top) and column on a given wall. */
export function brickNumber(wall: number, row: number, col: number): number {
  return wall * WALL_SIZE + (WALL_ROWS - 1 - row) * WALL_COLS + col + 1;
}
