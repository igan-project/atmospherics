import type { Quad } from "@igan/theme/cut.ts";

type Letter = { glyph: string; quad: Quad };

/** The big IGAN, the gap between A and N opened for the worker who sits there. In a 1440×560 box. */
export const hero: Letter[] = [
  { glyph: "I", quad: [[38, 26], [206, 12], [196, 546], [38, 558]] },
  { glyph: "G", quad: [[220, 9], [552, 22], [562, 534], [208, 547]] },
  { glyph: "A", quad: [[566, 22], [896, 8], [918, 550], [576, 534]] },
  { glyph: "N", quad: [[1000, 8], [1402, 28], [1402, 558], [1014, 550]] },
];

/** The name running off the foot, in a 1440×260 box. */
export const foot: Letter[] = [
  { glyph: "I", quad: [[38, 26], [238, 10], [226, 406], [38, 418]] },
  { glyph: "G", quad: [[252, 9], [640, 24], [652, 394], [240, 407]] },
  { glyph: "A", quad: [[654, 24], [1024, 8], [1040, 410], [666, 394]] },
  { glyph: "N", quad: [[1038, 8], [1402, 28], [1402, 418], [1054, 410]] },
];
