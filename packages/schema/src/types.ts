export type CameraPreset =
  | "reaction"
  | "establishing"
  | "wide"
  | "close-up"
  | "over-shoulder"
  | "medium";

export type BalloonKind = "speech" | "thought" | "caption";

export interface Emotion {
  angle: number;
  intensity: number;
}

/**
 * The built-in gestures, which many packs draw. A pack may also ship poses
 * under names of its own (`run`, `sit`), so any other string is allowed.
 */
export type PoseName = "wave" | "point" | "shrug" | "point-self" | "double-point" | (string & {});

export interface Body {
  character: string;
  emotion: Emotion;
  /** Claims the torso; the emotion still picks the face. A pose the pack lacks draws the usual torso. */
  pose?: PoseName;
  requested?: boolean;
}

export interface Line {
  speaker: string | "caption";
  balloon: BalloonKind;
  text: string;
}

export interface Panel {
  backdrop: string;
  roomTitle?: string;
  dark?: boolean;
  camera?: CameraPreset;
  bodies: Body[];
  speakers: Line[];
}

export interface ComicStripDocument {
  version: 1;
  panels: Panel[];
}
