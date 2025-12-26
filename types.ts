export enum AppState {
  INTRO = 'INTRO',
  MENU = 'MENU',
  GAME = 'GAME',
  GAMEOVER = 'GAMEOVER',
  VICTORY = 'VICTORY',
  TRANSITION = 'TRANSITION'
}

export type Language = 'EN' | 'PT';

export enum ViewDirection {
  LEFT = 'LEFT',
  CENTER = 'CENTER',
  RIGHT = 'RIGHT',
  MONITOR = 'MONITOR' // Looking down/at tablet
}

export enum AnimatronicType {
  TOY_BONNIE = 'TOY_BONNIE', // Front (Mask)
  TOY_CHICA = 'TOY_CHICA',   // Front (Mask)
  FOXY = 'FOXY',             // Front (Flashlight)
  ECHO_FREDDY = 'ECHO_FREDDY', // Right Door (Close Door)
  NIGHTMARE_BONNIE = 'NIGHTMARE_BONNIE', // Left Door (Close Door)
  THE_PUPPET = 'THE_PUPPET' // Monitor (Music Box)
}

export enum AnimatronicPosition {
  HIDDEN = 0,
  FAR = 1,
  NEAR = 2,
  DOOR_ZONE = 3, // Breathing/Visible in light
  OFFICE = 4 // Jumpscare
}

export interface Animatronic {
  id: AnimatronicType;
  name: string;
  aggression: number; // 1-20
  position: AnimatronicPosition;
  path: ViewDirection; // LEFT (Door), RIGHT (Door), CENTER (Hall)
  moveTimer: number;
}