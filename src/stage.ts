import {
  Color,
  DirectionalLight,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { outlineUniforms } from './looks';

/**
 * One transparent canvas over the whole window. World units are CSS pixels: x to the
 * right, y up (world y = -viewport y), the robots near z = 0. A narrow perspective camera
 * sits far back, so the z = 0 plane lines up with the page pixel for pixel and the
 * robots still read as solid objects.
 */
const FOV = 12;
const WHITE = new Color(0xffffff);
const WARM = new Color(0xffc68f);
/** The rim from behind, by firelight: a little moonlight at the window. */
const COOL = new Color(0xbfd0ff);

/**
 * How many device pixels to draw per CSS pixel: the screen's own, up to 2, and on a phone
 * no more than 1.5 (its GPU fills every pixel of the room each frame, and at 3× that's most
 * of its time; 1.5 on a small screen still looks sharp).
 */
export function pixelRatio() {
  const dpr = window.devicePixelRatio || 1;
  const phone = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 720;
  return Math.min(dpr, phone ? 1.5 : 2);
}

/**
 * The crew's outlines are a set width in px of the canvas they're drawn on: tell them its
 * size (CSS px). A Stage does on resize; in a three.js scene of your own, do on yours.
 */
export function setOutlineViewport(width: number, height: number, dpr = pixelRatio()) {
  outlineUniforms.viewport.value.set(width * dpr, height * dpr);
  outlineUniforms.outlinePx.value = 1.1 * dpr;
}

/** Where the plain camera is for a window `width` by `height` (viewport px, `z` in front of
 * the page): far off in front of its middle, the page's plane pixel for pixel. */
export function farEye(width: number, height: number) {
  return { x: width / 2, y: height / 2, z: height / 2 / Math.tan(((FOV / 2) * Math.PI) / 180) };
}

/**
 * Put `camera` at `eye` (viewport px, `z` in front of the page's plane) for a window `width` by
 * `height`: level, looking straight into the page, its picture shifted (setViewOffset) so the
 * page's plane is pixel for pixel wherever the eye is. Verticals stay vertical; an eye above
 * the window looks down on what stands on the floor and sees its top.
 *
 * `back` (px) stands the camera that much further back than the eye with the eye's lens, as a
 * camera walked back from it: everything is drawn smaller toward the eye's point, the near
 * more than the far (a site flying its camera in to a room's eye eases it down to 0); below 0
 * it walks in closer than the eye, through the page's plane if it goes in past it. `shift` (px) moves the picture that far down the window, as a
 * lens shifted up would, and `rise` (px) lifts the camera that far above the eye (below 0, lowers
 * it), still level.
 */
export function aimCamera(
  camera: PerspectiveCamera,
  eye: { x: number; y: number; z: number },
  width: number,
  height: number,
  back = 0,
  shift = 0,
  rise = 0,
) {
  const a = Math.max(eye.x, width - eye.x, 1);
  const b = Math.max(eye.y, height - eye.y, 1);
  // (In closer it may go on through the page's plane into the box, to look at what stands
  // further back in it: its near plane stays a little way in front of it.)
  const z = eye.z + back;
  camera.fov = (2 * Math.atan(b / eye.z) * 180) / Math.PI;
  camera.aspect = a / b;
  camera.position.set(eye.x, -eye.y + rise, z);
  camera.rotation.set(0, 0, 0);
  camera.near = Math.max(Math.abs(z) / 20, 2);
  camera.far = Math.max(z, eye.z) * 8;
  camera.setViewOffset(2 * a, 2 * b, a - eye.x, b - eye.y - shift, width, height);
  camera.updateProjectionMatrix();
}

export class Stage {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(FOV, 1, 1, 10);
  width = 1;
  height = 1;
  /** Where the camera is (viewport px), when it's at a room's eye (aim). */
  private eye: { x: number; y: number; z: number } | null = null;
  /** How far behind the room's eye the camera stands (px; aimCamera's `back`), how far its
   * picture is shifted down and how far above the eye it is (px). */
  private behind = 0;
  private shift = 0;
  private rise = 0;
  private lights: [HemisphereLight, DirectionalLight, DirectionalLight];

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.localClippingEnabled = true; // robots rise from behind the frame line
    // Soft studio light, as in the Blender previews: a bright sky, a key from the upper
    // left, and a rim from behind so ink robots don't melt into their shadows.
    const key = new DirectionalLight(0xffffff, 2.4);
    key.position.set(-0.55, 0.75, 1);
    const rim = new DirectionalLight(0xffffff, 1.4);
    rim.position.set(0.5, 0.6, -1);
    const sky = new HemisphereLight(0xffffff, 0x9a9a94, 1.9);
    this.lights = [sky, key, rim];
    this.scene.add(sky, key, rim);
  }

  /**
   * The room's light: `level` of the studio light (1 as it is), and how `warm` (0 white, 1
   * the colour of a fire and a reading lamp).
   */
  mood(level: number, warm = 0) {
    const [sky, key, rim] = this.lights;
    sky.intensity = 1.9 * level;
    key.intensity = 2.4 * level;
    rim.intensity = 1.4 * (0.4 + 0.6 * level);
    sky.color.copy(WHITE).lerp(WARM, warm);
    key.color.copy(WHITE).lerp(WARM, warm);
    rim.color.copy(WHITE).lerp(COOL, warm * 0.5);
  }

  resize(width: number, height: number) {
    const dpr = pixelRatio();
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.place();
    setOutlineViewport(width, height, dpr);
  }

  /**
   * Move the camera to a room's eye (viewport px, `z` in front of the page's plane; see
   * aimCamera), or back to its own place far off in front of the window's middle (null).
   */
  aim(eye: { x: number; y: number; z: number } | null) {
    const was = this.eye;
    if (!eye && !was) return;
    if (eye && was && eye.x === was.x && eye.y === was.y && eye.z === was.z) return;
    this.eye = eye ? { ...eye } : null;
    this.place();
  }

  /**
   * Stand the camera `px` further back than the room's eye (below 0, closer in), with the eye's
   * lens (aimCamera's `back`), its picture `shift` px down the window and the camera `rise` px
   * above the eye: for a camera that moves about a room's eye. 0, 0, 0 puts it at the eye. Only
   * while it's at a room's eye.
   */
  back(px: number, shift = 0, rise = 0) {
    if (px === this.behind && shift === this.shift && rise === this.rise) return;
    this.behind = px;
    this.shift = shift;
    this.rise = rise;
    if (this.eye) this.place();
  }

  private place() {
    const { width, height } = this;
    if (this.eye) {
      aimCamera(this.camera, this.eye, width, height, this.behind, this.shift, this.rise);
      return;
    }
    const d = farEye(width, height).z;
    this.camera.clearViewOffset();
    this.camera.fov = FOV;
    this.camera.aspect = width / height;
    this.camera.position.set(width / 2, -height / 2, d);
    this.camera.near = d / 4;
    this.camera.far = d * 4;
    this.camera.lookAt(width / 2, -height / 2, 0);
    this.camera.updateProjectionMatrix();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
  }
}
