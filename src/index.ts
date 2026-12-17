/**
 * The crew as a package (@wisdomousai/creatures): what a page needs to bring them on, and
 * the names to call them and their things by. The playground (playground/) uses
 * nothing else, so what it does any page can.
 */
import { MODELS, VERSION } from './version';

export { Crew, ROSTER, readFrame, type CrewOptions, type Fixture, type Member } from './crew';
export { Character, type Act, type Edge, type Frame, type Role, type Spec } from './character';
export {
  CARDS,
  PLAYGROUNDS,
  SECTIONS,
  inFamily,
  installCommand,
  type Card,
  type Family,
} from './families';
export { LOOKS, type FlameStyle, type LookName } from './looks';
/** A speech bubble over one of them, that follows them calmly. */
export { Bubble, headTop, type BubbleOptions, type Bounds, type Point } from './bubble';
/**
 * Tools the crew hold up: signs to read and lead the way with, and the rest (tools.ts). Ask with
 * crew.holdUp(); canHold() says whether a body can.
 */
export {
  GRIP_GAP,
  TOOLS,
  canHold,
  holdUp,
  toolFor,
  type Held,
  type HoldOptions,
  type Stand,
  type Mount,
  type Tool,
  type View,
} from './tools';
export { gripAt, gripOf, gripOn, handy, type Grip, type GripPart, type Hatches } from './props';
export type { Hold } from './character';
/** The set pieces there are, and which come out on each page (see Crew.page). */
export { SET, SET_PAGES } from './set';
/** The hangings there are, and which hang on each page. */
export { DECOR, PAGES } from './decor';
/** The games there are, and which are played on each page. */
export { GAMES, WORLD_GAMES } from './play';
export { MODELS, VERSION };

/*
 * For making creatures of your own (docs/how-they-are-made.md): a Character subclass, a line
 * in ROSTER and, for the colour look, a palette. These are what the crew themselves are made
 * with.
 */
export { clamp, type Env } from './character';
export { PALETTE as PALETTES, type Palette } from './looks';
export { Puppet, type Feel, type Turn } from './puppet';
export { EXPRESSIONS, type Expression, type FaceLayout } from './face';
export { Spring, wobble } from './spring';
export { FixedSpring, bump, cycle, ease } from './swimmer';
export { sin, swish, trot } from './moves';
/** The beacon's colour for each expression, and the party colours. */
export { BEACON, RAINBOW } from './bolt';

/*
 * For building a stage of your own round the crew (the playground's box is one): the box's
 * perspective and doors, the three.js stage, loading a model, the set's spots, the looks'
 * outfits, and the few of the crew a page talks to by name.
 */
export {
  Door,
  atDepth,
  depthAtScale,
  depthScale,
  eyeDistance,
  floorDepth,
  horizon,
  project,
  skyless,
} from './box';
export { ROOMS, type RoomPicture, type Setting } from './box-texture';
export { loadModel, type Body } from './character';
export { type Column } from './decor';
export { MATERIALS, type Surface, dress, type Outfit } from './looks';
export { still } from './bounds';
export { holdSelection } from './press';
export { Piece, type Spot } from './set';
export { KINDS as SET_KINDS, type Kind as SetKind } from './set-kinds';
export { KINDS as PROP_KINDS, type Kind as PropKind } from './props';
export { assetUrl } from './assets';
export { Stage, aimCamera, farEye, pixelRatio, setOutlineViewport } from './stage';
export { Owl } from './owl';
export { Tang } from './tang';

/*
 * For the crew in a three.js world of your own (docs/in-a-world.md): lanes of floor for them
 * to walk, laid flat in it, and the roaming that brings them on near whoever is looking.
 */
export { Lane, type LaneOptions, type LaneSpec } from './lane';
export { Roam, type RoamLink, type RoamOptions, type RoamSeat } from './roam';
