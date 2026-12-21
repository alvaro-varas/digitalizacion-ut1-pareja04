import { PALETTE } from './palette'

export type PixelColorMap = Record<string, string>

export const MOUSE_COLORS: PixelColorMap = {
  k: PALETTE.ink,
  d: PALETTE.mouseDark,
  m: PALETTE.mouseMid,
  l: PALETTE.mouseLight,
  p: PALETTE.mousePink,
  w: PALETTE.cream,
  i: PALETTE.ivory,
  a: PALETTE.oak,
  b: PALETTE.oakLight,
  e: PALETTE.goldPin,
}

// 24x26 crisp artisan mouse facing left (towards the cat & shelf)
export const MOUSE_IDLE_SPRITE: string[] = [
  '........................',
  '.....kkkk.....kkkk......',
  '....kllllk...kllllk.....',
  '...klpppplk.klpppplk....',
  '...klppppk...kppppmk....',
  '...klppppkkkkkppppmk....',
  '....kllmmllllmmmllk.....',
  '.....kllmmmmmmmmdk......',
  '....kllmimmmmmimmdk.....',
  '....klmkkmmmmmkmmmk.....',
  '...kpplmmmmmllmmmmk.....',
  '...kkllllllmmmmmmdk.....',
  '....kddmmllllmddddk.....',
  '......kkwwiiwwkkk.......',
  '.....kbbwiiiiwwbdk......',
  '....kbbwwiiiiwwbmdk.....',
  '....klbwwiiiiwwbmdk.....',
  '....kmmwwaaaawwmddk.....',
  '.....kdkwaaaawdmdk..kk..',
  '......kkwiiiiwmdk..kpdk.',
  '.......kwwwwwwdk..kppk..',
  '.......kmmdkdmmdkkppk...',
  '......kmmmd.kmmdkppk....',
  '......kppdk.kppdkk......',
  '......kkkk...kkkk.......',
  '........................',
]

// 26x26 pointing pose: artisan mouse raises a wooden pointer up-left
export const MOUSE_POINT_SPRITE: string[] = [
  '.k........................',
  '.eb.......................',
  '..eb...kkkk.....kkkk......',
  '...eb.kllllk...kllllk.....',
  '....ebklpppplkklpppplk....',
  '...kbbklppppk..kppppmk....',
  '..klmmklppppkkkkppppmk....',
  '...kllkllmmllllmmmllk.....',
  '....kkkllmmmmmmmmdk.......',
  '......kllmimmmmmimmdk.....',
  '......klmkkmmmmmkmmmk.....',
  '.....kpplmmmmmllmmmmk.....',
  '.....kkllllllmmmmmmdk.....',
  '......kddmmllllmddddk.....',
  '........kkwwiiwwkkk.......',
  '......klbwiiiiwwbdk.......',
  '.....klbwwiiiiwwbmdk......',
  '......kmwwaaaawwmddk......',
  '.......kwaaaawdmdk..kk....',
  '.......kwiiiiwmdk..kpdk...',
  '.......kwwwwwwdk..kppk....',
  '.......kmmdkdmmdkkppk.....',
  '......kmmmd.kmmdkppk......',
  '......kppdk.kppdkk........',
  '......kkkk...kkkk.........',
  '..........................',
]

export const CAT_COLORS: PixelColorMap = {
  k: PALETTE.ink,
  d: PALETTE.catDark,
  m: PALETTE.catMid,
  l: PALETTE.catLight,
  c: PALETTE.catBelly,
  p: PALETTE.mousePink,
  w: PALETTE.ivory,
  g: PALETTE.sageLight,
}

// 28x24 curious tabby cat facing right (towards the cheese shelf)
export const CAT_CURIOUS_SPRITE: string[] = [
  '............................',
  '..kk..........kk...kk.......',
  '.kmmk........kmlk.kmlk......',
  'kmllk.......kmlplkklplk.....',
  'kmmk........kmllllllllk.....',
  'kddk........kllmmmmlllk.....',
  '.kmk........kmmlmmmmlmk.....',
  '..kmk..kkkkkklmkkmmkkmk.....',
  '..kmmkkmlllmklmkwmmkwmk.....',
  '...kmmmlmmmmlmmccppccmk.....',
  '....kmmlmmmmmmllccccllk.....',
  '....kmdmmllmmmmmllllmk......',
  '....kddmmmlmmmmmmmmmk.......',
  '.....kddmmmmmmmmlmmk........',
  '.....kddmmdmmmmdmmk.........',
  '.....kmmlmkdmmkmmmk.........',
  '.....kmmlmkdmmkmmmk.........',
  '.....kmmmk.kmmkmmmk.........',
  '.....kccck.kcckccck.........',
  '.....kkkkk.kkkkkkkk.........',
  '............................',
  '............................',
  '............................',
  '............................',
]

// 28x24 surprised tabby cat jumping slightly with ears back and wide eyes
export const CAT_SURPRISE_SPRITE: string[] = [
  '............................',
  '...kk......k.........k......',
  '..kmlk....kmlk.....klmk.....',
  '.kmllk...kmlplk...klplmk....',
  '.kmmk....kmllllllllllmmk....',
  '.kmmk...kllmmmkkkkmmmllk....',
  '.kddk...klmwwwkmmkwwwmlk....',
  '..kmmk..klmwkwkmmpwkwmlk....',
  '...kmmkkklmwwwkmmkwwwmlk....',
  '...kmmmmlmmllmmkkmmllmkk....',
  '....kmmmlmmmmccccccmmk......',
  '....kmmlmmmmmllcccclmk......',
  '....kmdmmllmmmmllllmmk......',
  '....kddmmmmmmmmmmmmmk.......',
  '.....kddmmmmmmmmlmmk........',
  '....kmmlmkddmmdmmkmmk.......',
  '...kmmlmk.kmmk.kmmkmmk......',
  '...kccck..kcck..kccck.......',
  '...kkkk...kkkk..kkkkk.......',
  '............................',
  '............................',
  '............................',
  '............................',
  '............................',
]

export const CHEESE_COLORS: PixelColorMap = {
  k: PALETTE.ink,
  d: PALETTE.cheeseDark,
  m: PALETTE.cheeseMid,
  l: PALETTE.cheeseLight,
  w: PALETTE.ivory,
}

// 28x16 aged Zamora cheese wheel
export const CHEESE_WHEEL_SPRITE: string[] = [
  '.......kkkkkkkkkkkkkk.......',
  '....kkkllllllllllllllkkk....',
  '..kkllwwwwlllllllllllddlkk..',
  '.kllwwllllllllllddlllllldlk.',
  '.klllllddllllllllllllllmllk.',
  'kdlllllllllllllllddllllllldk',
  'kmmmmmmmmmmmmmmmmmmmmmmmmmmk',
  'kmmmmddmmmmmmmmmddmmmmmmmmmk',
  'kmmmmdmmmmmmmmmmmmmmddmmmmmk',
  'kdmmmmmmmmmmddmmmmmmmdmmmmmk',
  'kdmmmmmmmmmmmmmmmmmmmmmmmmmk',
  '.kdmmmmddmmmmmmmmmmmmmmmmmk.',
  '.kddmmmmmmmmmmmmddmmmmmmddk.',
  '..kkdddmmmmmmmmmmmmmmdddkk..',
  '....kkkddddddddddddddkkk....',
  '.......kkkkkkkkkkkkkk.......',
]

// 18x12 cheese wedge
export const CHEESE_WEDGE_SPRITE: string[] = [
  '..........kkkkkk..',
  '.......kkkllllllk.',
  '....kkkllwwlllllmk',
  '.kkkllllllllllmmdk',
  'klllllllllmmddmmdk',
  'kmmmmmmmmmmmmmmmdk',
  'kmmddmmmmmddmmmmdk',
  'kmmmdmmmmmdmmmmddk',
  'kdmmmmmmmmmmmmmddk',
  'kddmmmddmmmmmmddkk',
  '.kkkddddddddddkk..',
  '....kkkkkkkkkk....',
]

export const LANTERN_COLORS: PixelColorMap = {
  k: PALETTE.ink,
  b: PALETTE.bark,
  o: PALETTE.oak,
  w: PALETTE.lanternCore,
  y: PALETTE.lanternWarm,
  a: PALETTE.alertBright,
}

export const LANTERN_FRAME_A: string[] = [
  '......kkkk......',
  '.......kk.......',
  '.....kkkkkk.....',
  '....kbbbbbbk....',
  '...kbboooobbk...',
  '..kkkkkkkkkkkk..',
  '...kkyyyyyykk...',
  '...kyywwwwyyk...',
  '...kywwwwwyyk...',
  '...kyawwwwayk...',
  '...kyywwwwyyk...',
  '...kkyyyyyykk...',
  '..kkkkkkkkkkkk..',
  '...kbbbbbbbbk...',
  '....kkkkkkkk....',
]

export const LANTERN_FRAME_B: string[] = [
  '......kkkk......',
  '.......kk.......',
  '.....kkkkkk.....',
  '....kbbbbbbk....',
  '...kbboooobbk...',
  '..kkkkkkkkkkkk..',
  '...kkyyyyyykk...',
  '...kywwwwwyyk...',
  '...kyywwwwyyk...',
  '...kyywwwwayk...',
  '...kyywwwwyyk...',
  '...kkyyyyyykk...',
  '..kkkkkkkkkkkk..',
  '...kbbbbbbbbk...',
  '....kkkkkkkk....',
]

export const BUBBLE_COLORS: PixelColorMap = {
  k: PALETTE.ink,
  w: PALETTE.ivory,
  c: PALETTE.cream,
  a: PALETTE.alertBright,
  b: PALETTE.slate,
}

export const BUBBLE_QUESTION: string[] = [
  '..kkkkkkkkk..',
  '.kwwwwwwwwwk.',
  'kwwwbbbbbwwwk',
  'kwwbbwwwbbwwk',
  'kwwwwwwbbwwwk',
  'kwwwwwbbwwwwk',
  'kwwwwwwwwwwwk',
  'kwwwwwbbwwwwk',
  'kcwwwwwwwwwck',
  '.kckkkkkkkck.',
  '..kck........',
  '...k.........',
]

export const BUBBLE_ALERT: string[] = [
  '..kkkkkkkkk..',
  '.kwwwwwwwwwk.',
  'kwwwwwaawwwwk',
  'kwwwwwaawwwwk',
  'kwwwwwaawwwwk',
  'kwwwwwaawwwwk',
  'kwwwwwwwwwwwk',
  'kwwwwwaawwwwk',
  'kcwwwwwwwwwck',
  '.kckkkkkkkck.',
  '........kck..',
  '.........k...',
]
