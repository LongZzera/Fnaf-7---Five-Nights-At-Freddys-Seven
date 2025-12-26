import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { ViewDirection, Animatronic, AnimatronicPosition, AnimatronicType, Language } from '../types';
import { INITIAL_ANIMATRONICS, GAME_DURATION_SECONDS, PHONE_SCRIPTS } from '../constants';

interface GameLoopProps {
  night: number;
  language: Language;
  onGameOver: (killer: string) => void;
  onVictory: () => void;
}

// --- AUDIO SYSTEM ---
const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
let audioCtx: AudioContext | null = null;

const initAudio = () => {
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
};

// Expanded Sound Cue System
const playSoundCue = (type: 'BREATH' | 'STEP' | 'AMBIENCE' | 'ALARM' | 'SCRAPE' | 'DOOR_MOVE' | 'LIGHT_CLICK' | 'MASK_MOVE' | 'MONITOR_FLIP' | 'PHONE_RING', pan: number = 0) => {
    const ctx = initAudio();
    if (!ctx) return;

    const t = ctx.currentTime;
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;

    gain.connect(panner);
    panner.connect(ctx.destination);

    if (type === 'DOOR_MOVE') {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.linearRampToValueAtTime(100, t + 0.5);
        
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.5);
        
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.5);
    } 
    else if (type === 'LIGHT_CLICK') {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, t);
        
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
        
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.1);
    }
    else if (type === 'MASK_MOVE') {
        const bufferSize = ctx.sampleRate * 0.5;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, t);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.4);
        
        noise.start(t);
    }
    else if (type === 'MONITOR_FLIP') {
         const osc = ctx.createOscillator();
         osc.type = 'sine';
         osc.frequency.setValueAtTime(600, t);
         osc.frequency.linearRampToValueAtTime(200, t + 0.3);
         gain.gain.setValueAtTime(0.1, t);
         gain.gain.linearRampToValueAtTime(0, t + 0.3);
         osc.connect(gain);
         osc.start(t);
         osc.stop(t + 0.3);
    }
    else if (type === 'PHONE_RING') {
         const osc = ctx.createOscillator();
         osc.type = 'square';
         osc.frequency.setValueAtTime(800, t);
         // Modulation for "Ring Ring"
         gain.gain.setValueAtTime(0.1, t);
         gain.gain.setValueAtTime(0.1, t + 0.5);
         gain.gain.setValueAtTime(0, t + 0.51);
         gain.gain.setValueAtTime(0, t + 1.0);
         gain.gain.setValueAtTime(0.1, t + 1.01);
         gain.gain.setValueAtTime(0, t + 1.5);

         osc.connect(gain);
         osc.start(t);
         osc.stop(t + 2.0);
    }
    else if (type === 'BREATH') {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, t);
        
        noise.connect(filter);
        filter.connect(gain);
        
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.8, t + 0.5); 
        gain.gain.linearRampToValueAtTime(0, t + 1.5); 
        
        noise.start(t);
        noise.stop(t + 2);
    } 
    else if (type === 'STEP') {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(100, t);
        osc.frequency.exponentialRampToValueAtTime(10, t + 0.3);
        
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);

        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.4);
    }
    else if (type === 'SCRAPE') {
        const bufferSize = ctx.sampleRate * 1.5;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 8; 
        filter.frequency.setValueAtTime(800, t);
        filter.frequency.linearRampToValueAtTime(400, t + 1.5);

        noise.connect(filter);
        filter.connect(gain);

        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.3, t + 0.2);
        gain.gain.linearRampToValueAtTime(0, t + 1.5);

        noise.start(t);
        noise.stop(t + 1.5);
    }
    else if (type === 'ALARM') {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.linearRampToValueAtTime(600, t + 0.2);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.2);
        osc.connect(gain);
        osc.start(t);
        osc.stop(t + 0.2);
    }
};

const playJumpscareSound = (type: AnimatronicType) => {
    const ctx = initAudio();
    if (!ctx) return;
    
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const distortion = ctx.createWaveShaper();

    const curve = new Float32Array(44100);
    for (let i = 0; i < 44100; i++) {
        const x = (i * 2) / 44100 - 1;
        curve[i] = (3 + 20) * x * 20 * (Math.PI / 180) / (Math.PI + 20 * Math.abs(x));
    }
    distortion.curve = curve;
    distortion.oversample = '4x';

    osc.connect(distortion);
    distortion.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.linearRampToValueAtTime(50, t + 1); 
    gain.gain.setValueAtTime(0.8, t);

    osc.start(t);
    osc.stop(t + 2.5);
};

const GameLoop: React.FC<GameLoopProps> = ({ night, language, onGameOver, onVictory }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  
  // -- REFS --
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animatronicsRef = useRef<Animatronic[]>(
      JSON.parse(JSON.stringify(INITIAL_ANIMATRONICS)).map((a: Animatronic) => ({
          ...a,
          aggression: Math.min(20, a.aggression + (night - 1)) 
      }))
  );
  
  // 3D Objects
  const flashlightRef = useRef<THREE.SpotLight | null>(null);
  const leftDoorMeshRef = useRef<THREE.Mesh | null>(null);
  const rightDoorMeshRef = useRef<THREE.Mesh | null>(null);
  const leftButtonRef = useRef<THREE.Mesh | null>(null);
  const rightButtonRef = useRef<THREE.Mesh | null>(null);
  const fanBladeRef = useRef<THREE.Group | null>(null);
  const maskMeshRef = useRef<THREE.Group | null>(null);
  const animatronicModelsRef = useRef<Map<AnimatronicType, THREE.Group>>(new Map());

  // -- STATE --
  const [view, setView] = useState<ViewDirection>(ViewDirection.CENTER);
  const [maskOn, setMaskOn] = useState(false);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [monitorOpen, setMonitorOpen] = useState(false);
  const [leftDoorClosed, setLeftDoorClosed] = useState(false);
  const [rightDoorClosed, setRightDoorClosed] = useState(false);
  const [jumpscareActive, setJumpscareActive] = useState<AnimatronicType | null>(null);
  const [musicBoxLevel, setMusicBoxLevel] = useState(100);
  const [maskToxicity, setMaskToxicity] = useState(0);
  
  // Phone Guy State
  const [phoneActive, setPhoneActive] = useState(false);
  const [phoneText, setPhoneText] = useState("");
  const phoneIntervalRef = useRef<number | null>(null);
  
  const [time, setTime] = useState(0); 
  
  const isWindingRef = useRef(false);
  const [power, setPower] = useState(100);
  const [usage, setUsage] = useState(1);

  const gameStateRef = useRef({
      view, maskOn, flashlightOn, monitorOpen, leftDoorClosed, rightDoorClosed, power, musicBoxLevel, jumpscareActive, maskToxicity, time, phoneActive
  });

  useEffect(() => {
      gameStateRef.current = {
          view, maskOn, flashlightOn, monitorOpen, leftDoorClosed, rightDoorClosed, power, musicBoxLevel, jumpscareActive, maskToxicity, time, phoneActive
      };
  }, [view, maskOn, flashlightOn, monitorOpen, leftDoorClosed, rightDoorClosed, power, musicBoxLevel, jumpscareActive, maskToxicity, time, phoneActive]);

  // --- PHONE GUY LOGIC ---
  useEffect(() => {
      // Play Phone Guy Message if valid night
      if (night <= 6 && PHONE_SCRIPTS[night]) {
          const script = PHONE_SCRIPTS[night][language];
          setPhoneActive(true);
          
          // Audio Ring
          const ringInterval = setInterval(() => {
             if(gameStateRef.current.jumpscareActive) {
                 clearInterval(ringInterval);
                 return;
             }
             playSoundCue('PHONE_RING'); 
          }, 3000);

          // Simulate answering after 5 seconds
          setTimeout(() => {
              clearInterval(ringInterval);
              if (gameStateRef.current.jumpscareActive) return;

              // Speak text
              if ('speechSynthesis' in window) {
                   const utterance = new SpeechSynthesisUtterance(script);
                   utterance.pitch = 0.8; // Lower pitch for creepiness
                   utterance.rate = 0.9;
                   // Try to set language
                   utterance.lang = language === 'EN' ? 'en-US' : 'pt-BR';
                   window.speechSynthesis.speak(utterance);
                   
                   // Sync text display
                   setPhoneText(script);
                   
                   utterance.onend = () => {
                       setPhoneActive(false);
                       setPhoneText("");
                   };
              } else {
                  // Fallback if no TTS
                  setPhoneText(script);
                  setTimeout(() => {
                      setPhoneActive(false);
                      setPhoneText("");
                  }, 20000);
              }

          }, 5000);

          return () => {
              clearInterval(ringInterval);
              window.speechSynthesis.cancel();
          };
      }
  }, [night, language]);

  // --- JUMPSCARE TRIGGER ---
  const triggerJumpscare = useCallback((animatronicId: AnimatronicType, killerName: string) => {
      if (gameStateRef.current.jumpscareActive) return;

      window.speechSynthesis.cancel(); // Stop phone guy
      setJumpscareActive(animatronicId);
      setMonitorOpen(false);
      setMaskOn(false);
      
      playJumpscareSound(animatronicId);

      setTimeout(() => {
          onGameOver(killerName);
      }, 2000);
  }, [onGameOver]);

  // --- 3D TEXTURE HELPERS (PROCEDURAL) ---
  const createNoiseTexture = (colorHex: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 256; canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
          ctx.fillStyle = colorHex;
          ctx.fillRect(0,0,256,256);
          for(let i=0; i<10000; i++) {
              ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`;
              ctx.fillRect(Math.random()*256, Math.random()*256, 2, 2);
          }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      return tex;
  };

  const createMetalTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256; canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
          ctx.fillStyle = '#444';
          ctx.fillRect(0,0,256,256);
          // Scratches
          ctx.strokeStyle = '#555';
          for(let i=0; i<50; i++) {
              ctx.beginPath();
              ctx.moveTo(0, Math.random()*256);
              ctx.lineTo(256, Math.random()*256);
              ctx.stroke();
          }
          // Rivets
          ctx.fillStyle = '#222';
          for(let x=20; x<256; x+=40) {
              for(let y=20; y<256; y+=40) {
                  ctx.beginPath();
                  ctx.arc(x,y,3,0,Math.PI*2);
                  ctx.fill();
              }
          }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      return tex;
  };

  const createTileTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512; canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if(ctx) {
          ctx.fillStyle = '#CCCCCC';
          ctx.fillRect(0,0,512,512);
          ctx.strokeStyle = '#999999';
          ctx.lineWidth = 2;
          const size = 64;
          for(let y=0; y<512; y+=size) {
              for(let x=0; x<512; x+=size) {
                  ctx.strokeRect(x,y,size,size);
                  // Dirt
                  if(Math.random() > 0.7) {
                      ctx.fillStyle = 'rgba(100,80,60,0.3)';
                      ctx.fillRect(x+10, y+10, 20, 20);
                  }
              }
          }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 4);
      return tex;
  };

  // --- DETAILED ANIMATRONIC CREATION ---
  const createAnimatronicMesh = (type: AnimatronicType): THREE.Group => {
    const group = new THREE.Group();
    
    // Materials
    let baseColor = 0x888888;
    let roughness = 0.5;
    let metalness = 0.4;
    let isWithered = false;
    let eyeColor = 0xffffff;

    if (type === AnimatronicType.FOXY) { baseColor = 0x8a3324; roughness = 0.7; isWithered = true; eyeColor = 0xffaa00; }
    if (type === AnimatronicType.TOY_BONNIE) { baseColor = 0x55aaff; roughness = 0.2; metalness = 0.6; eyeColor = 0x00ff00; }
    if (type === AnimatronicType.TOY_CHICA) { baseColor = 0xffcc00; roughness = 0.2; metalness = 0.6; eyeColor = 0x00aaff; }
    if (type === AnimatronicType.ECHO_FREDDY) { baseColor = 0x4d3319; roughness = 0.6; metalness = 0.2; eyeColor = 0x33ffff; isWithered = true; }
    if (type === AnimatronicType.NIGHTMARE_BONNIE) { baseColor = 0x333366; roughness = 0.9; metalness = 0.3; eyeColor = 0xff0000; isWithered = true; }
    if (type === AnimatronicType.THE_PUPPET) { baseColor = 0x111111; roughness = 0.9; }

    const skinMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness, metalness });
    const jointMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5, metalness: 0.8 }); // Endoskeleton
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.2, metalness: 0.1 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });

    // Helper: Limb Segment
    const createLimb = (width: number, length: number, pos: THREE.Vector3, rot: THREE.Euler) => {
        const limbGroup = new THREE.Group();
        limbGroup.position.copy(pos);
        limbGroup.rotation.copy(rot);

        // Endo
        const endo = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.5, width * 0.5, length), jointMat);
        limbGroup.add(endo);

        // Suit Parts (Split to show endo if withered)
        if (isWithered) {
             const p1 = new THREE.Mesh(new THREE.CylinderGeometry(width, width, length * 0.4), skinMat);
             p1.position.y = length * 0.2;
             const p2 = new THREE.Mesh(new THREE.CylinderGeometry(width, width, length * 0.3), skinMat);
             p2.position.y = -length * 0.25;
             limbGroup.add(p1, p2);
        } else {
             const part = new THREE.Mesh(new THREE.CylinderGeometry(width, width, length * 0.9), skinMat);
             limbGroup.add(part);
        }
        return limbGroup;
    };

    // Helper: Joint
    const createJoint = (pos: THREE.Vector3) => {
        const j = new THREE.Mesh(new THREE.SphereGeometry(0.15), jointMat);
        j.position.copy(pos);
        return j;
    };

    if (type === AnimatronicType.THE_PUPPET) {
        // Puppet Logic (Slim, mask)
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4), new THREE.MeshStandardMaterial({color: 0x111111}));
        body.position.y = 0.7;
        
        // Buttons
        const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02), new THREE.MeshBasicMaterial({color:0xffffff}));
        b1.rotation.x = Math.PI/2; b1.position.set(0, 0.9, 0.08);
        const b2 = b1.clone(); b2.position.set(0, 0.7, 0.08);
        const b3 = b1.clone(); b3.position.set(0, 0.5, 0.08);
        
        group.add(body, b1, b2, b3);

        const maskGeo = new THREE.SphereGeometry(0.35, 32, 32);
        // Flatten mask slightly
        maskGeo.applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 0.6));
        const mask = new THREE.Mesh(maskGeo, new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.1}));
        mask.position.y = 1.6;
        
        // Face Paint
        const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.06), new THREE.MeshBasicMaterial({color: 0x000000}));
        eye.position.set(-0.12, 1.65, 0.2); eye.rotation.y = 0.2;
        const eye2 = eye.clone(); eye2.position.set(0.12, 1.65, 0.2); eye2.rotation.y = -0.2;
        
        const tear = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.4), new THREE.MeshBasicMaterial({color: 0x8800cc}));
        tear.position.set(-0.12, 1.5, 0.18);
        const tear2 = tear.clone(); tear2.position.set(0.12, 1.5, 0.18);
        
        const smile = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 16, 32, Math.PI), new THREE.MeshBasicMaterial({color:0x000000}));
        smile.position.set(0, 1.45, 0.18);
        smile.rotation.x = Math.PI;

        group.add(mask, eye, eye2, tear, tear2, smile);
        
        // Slim Arms
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2), skinMat);
        arm.position.set(-0.4, 1.0, 0); arm.rotation.z = 0.3;
        const arm2 = arm.clone(); arm2.position.set(0.4, 1.0, 0); arm2.rotation.z = -0.3;
        group.add(arm, arm2);

        group.visible = false;
        return group;
    }

    // --- HUMANOID ANIMATRONICS ---

    // Torso (Tapered)
    const torsoTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.6, 8), skinMat);
    torsoTop.position.y = 0.8;
    const torsoBot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.3, 8), skinMat);
    torsoBot.position.y = 0.35;
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2), jointMat);
    waist.position.y = 0.55; // Connects pieces
    group.add(torsoTop, torsoBot, waist);

    // Head Container
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.2;

    // Jaw Logic
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.45), skinMat);
    headGroup.add(skull);
    
    // Lower Jaw (Distinct part)
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.35), skinMat);
    jaw.position.y = -0.25;
    jaw.rotation.x = 0.2; // Mouth slightly open
    headGroup.add(jaw);

    // Scary Teeth
    const teethCount = 8;
    for(let i=0; i<teethCount; i++) {
        const t = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.08, 4), toothMat);
        const angle = (i / (teethCount-1)) * Math.PI - Math.PI/2;
        t.position.set(Math.sin(angle)*0.15, -0.2, Math.cos(angle)*0.15 + 0.1);
        t.rotation.x = Math.PI; // Point down
        skull.add(t);
        
        const t2 = t.clone();
        t2.rotation.x = 0; // Point up
        t2.position.y = 0.05;
        jaw.add(t2);
    }

    // Snout
    if (type !== AnimatronicType.TOY_CHICA) {
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.15), skinMat);
        snout.position.set(0, -0.1, 0.25);
        skull.add(snout);
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05), new THREE.MeshStandardMaterial({color:0x000000}));
        nose.position.z = 0.08;
        snout.add(nose);
    } else {
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 4), new THREE.MeshStandardMaterial({color:0xffaa00}));
        beak.rotation.x = -Math.PI/2;
        beak.position.set(0, -0.1, 0.25);
        skull.add(beak);
    }

    // Eyes (Deep set)
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06), new THREE.MeshBasicMaterial({color:0x000000}));
    const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.02), eyeMat);
    pupilL.position.z = 0.05; eyeL.add(pupilL);
    eyeL.position.set(-0.12, 0.05, 0.22);

    const eyeR = eyeL.clone();
    eyeR.position.set(0.12, 0.05, 0.22);
    skull.add(eyeL, eyeR);

    // Ears
    if (type.includes('BONNIE')) {
        const earL = createLimb(0.1, 0.6, new THREE.Vector3(-0.15, 0.4, 0), new THREE.Euler(0,0,0.2));
        const earR = createLimb(0.1, 0.6, new THREE.Vector3(0.15, 0.4, 0), new THREE.Euler(0,0,-0.2));
        const topL = createLimb(0.1, 0.3, new THREE.Vector3(0, 0.4, 0), new THREE.Euler(0.3,0,0));
        const topR = createLimb(0.1, 0.3, new THREE.Vector3(0, 0.4, 0), new THREE.Euler(0.3,0,0));
        earL.add(topL); earR.add(topR);
        headGroup.add(earL, earR);
    } else if (type === AnimatronicType.FOXY || type === AnimatronicType.ECHO_FREDDY) {
        const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1), skinMat);
        earL.rotation.x = Math.PI/2; earL.position.set(-0.25, 0.25, 0);
        const earR = earL.clone(); earR.position.set(0.25, 0.25, 0);
        headGroup.add(earL, earR);
    }

    // Accessories
    if (type === AnimatronicType.ECHO_FREDDY) {
        const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2), new THREE.MeshStandardMaterial({color:0x000000}));
        hat.position.y = 0.3;
        skull.add(hat);
    }

    group.add(headGroup);

    // Limbs (Arms)
    group.add(createJoint(new THREE.Vector3(-0.45, 1.0, 0))); // Shoulder L
    group.add(createJoint(new THREE.Vector3(0.45, 1.0, 0))); // Shoulder R

    const armL = createLimb(0.15, 0.6, new THREE.Vector3(-0.45, 0.7, 0), new THREE.Euler(0,0,0.1));
    const armR = createLimb(0.15, 0.6, new THREE.Vector3(0.45, 0.7, 0), new THREE.Euler(0,0,-0.1));
    
    // Lower Arms
    const foreArmL = createLimb(0.12, 0.5, new THREE.Vector3(0, -0.6, 0.1), new THREE.Euler(-0.5,0,0));
    const foreArmR = createLimb(0.12, 0.5, new THREE.Vector3(0, -0.6, 0.1), new THREE.Euler(-0.5,0,0));

    // Hook for Foxy
    if (type === AnimatronicType.FOXY) {
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 16, Math.PI), new THREE.MeshStandardMaterial({color:0x999999, metalness:1}));
        hook.rotation.z = Math.PI/2; hook.position.y = -0.3;
        foreArmR.add(hook);
    } else {
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), skinMat);
        hand.position.y = -0.3;
        foreArmR.add(hand);
    }
    const handL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), skinMat);
    handL.position.y = -0.3;
    foreArmL.add(handL);

    armL.add(foreArmL);
    armR.add(foreArmR);
    group.add(armL, armR);

    group.visible = false;
    return group;
  };

  const createMaskMesh = () => {
      const group = new THREE.Group();
      
      const maskColor = 0x664422; // Brownish bear
      const lightColor = 0x886644;
      const noseColor = 0x111111;

      // Materials
      const furMat = new THREE.MeshStandardMaterial({ color: maskColor, roughness: 0.9 });
      const lightFurMat = new THREE.MeshStandardMaterial({ color: lightColor, roughness: 0.9 });
      const blackMat = new THREE.MeshBasicMaterial({ color: 0x000000 });

      // Main Head Shape (Sphere modified)
      const headGeo = new THREE.SphereGeometry(2, 32, 32, 0, Math.PI * 2, 0, Math.PI/1.8);
      headGeo.applyMatrix4(new THREE.Matrix4().makeScale(1, 0.8, 1));
      
      const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: maskColor, roughness: 0.9, side: THREE.DoubleSide }));
      head.rotation.x = Math.PI / 1.5; // Rotate to cover face
      head.position.z = -1.5; // In front of camera
      group.add(head);

      const eyeFrameGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.2, 16, 1, true);
      const eyeL = new THREE.Mesh(eyeFrameGeo, blackMat);
      eyeL.rotation.x = Math.PI/2;
      eyeL.position.set(-0.8, 0, -1.8);
      
      const eyeR = eyeL.clone();
      eyeR.position.set(0.8, 0, -1.8);
      group.add(eyeL, eyeR);

      // Snout (Inside view - bottom)
      const snout = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 1), lightFurMat);
      snout.position.set(0, -1.0, -2.0);
      group.add(snout);
      
      // Nose
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.2), new THREE.MeshStandardMaterial({color: noseColor}));
      nose.position.set(0, -0.6, -2.4);
      group.add(nose);

      // Ears
      const earGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.2);
      const earL = new THREE.Mesh(earGeo, furMat);
      earL.rotation.z = 0.5; earL.rotation.x = Math.PI/2;
      earL.position.set(-1.8, 1.5, -1.0);
      
      const earR = new THREE.Mesh(earGeo, furMat);
      earR.rotation.z = -0.5; earR.rotation.x = Math.PI/2;
      earR.position.set(1.8, 1.5, -1.0);
      
      group.add(earL, earR);

      group.visible = false;
      return group;
  }

  // --- UPDATE VISUALS ---
  const updateVisuals = useCallback(() => {
    const state = gameStateRef.current;
    if (!animatronicModelsRef.current.size || !cameraRef.current) return;

    // Update Mask
    if (maskMeshRef.current) {
        maskMeshRef.current.visible = state.maskOn && !state.monitorOpen;
        // Bobbing effect for breathing
        if (state.maskOn) {
            maskMeshRef.current.position.y = Math.sin(Date.now() / 500) * 0.05;
        }
    }

    // Update Door Buttons
    if (leftButtonRef.current) {
        (leftButtonRef.current.material as THREE.MeshBasicMaterial).color.setHex(state.leftDoorClosed ? 0xff0000 : 0x00ff00);
    }
    if (rightButtonRef.current) {
        (rightButtonRef.current.material as THREE.MeshBasicMaterial).color.setHex(state.rightDoorClosed ? 0xff0000 : 0x00ff00);
    }

    animatronicsRef.current.forEach(anim => {
      const mesh = animatronicModelsRef.current.get(anim.id);
      if (!mesh) return;
      mesh.visible = false;
      
      // JUMPSCARE POSITION (OFFICE)
      if (state.jumpscareActive === anim.id) {
          mesh.visible = true;
          const cam = cameraRef.current;
          if (cam) {
              const vector = new THREE.Vector3(0, -0.4, -0.8); // Much closer
              vector.applyQuaternion(cam.quaternion);
              mesh.position.copy(cam.position).add(vector);
              mesh.lookAt(cam.position);
          }
          return;
      }

      // HALLWAY / DOOR POSITIONS
      if (anim.position === AnimatronicPosition.DOOR_ZONE) {
          if (anim.path === ViewDirection.LEFT) {
             mesh.position.set(-5.5, 0, -1.0); // Outside Doorway (Hall)
             mesh.rotation.set(0, Math.PI / 2.5, 0); // Angled inward
             if (state.view === ViewDirection.LEFT) mesh.visible = true;
          } 
          else if (anim.path === ViewDirection.RIGHT) {
             mesh.position.set(5.5, 0, -1.0); // Outside Doorway (Hall)
             mesh.rotation.set(0, -Math.PI / 2.5, 0); 
             if (state.view === ViewDirection.RIGHT) mesh.visible = true;
          }
          else if (anim.path === ViewDirection.CENTER) {
              mesh.position.set(0, 0, -6); 
              mesh.rotation.set(0, 0, 0);
              if (state.view === ViewDirection.CENTER) mesh.visible = true;
          }
      }
      else if (anim.position === AnimatronicPosition.FAR && anim.path === ViewDirection.CENTER) {
           mesh.position.set(0, 0, -14);
           mesh.rotation.set(0, 0, 0);
           if (state.view === ViewDirection.CENTER) mesh.visible = true;
      }
    });
  }, []);

  useEffect(() => {
      updateVisuals();
  }, [view, flashlightOn, monitorOpen, jumpscareActive, maskOn, updateVisuals]);


  // --- SCENE INIT ---
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505); 
    scene.fog = new THREE.Fog(0x000000, 2, 15); 
    sceneRef.current = scene;

    const w = mountRef.current.clientWidth;
    const h = mountRef.current.clientHeight;

    const camera = new THREE.PerspectiveCamera(85, w / h, 0.1, 100);
    camera.position.set(0, 1.6, 0);
    cameraRef.current = camera;

    const mask = createMaskMesh();
    camera.add(mask);
    maskMeshRef.current = mask;
    scene.add(camera);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // --- OFFICE GEOMETRY ---
    const wallTex = createNoiseTexture('#555566');
    const floorTex = createNoiseTexture('#1a1a1a'); // Dark carpet
    const metalTex = createMetalTexture();
    const ceilingTex = createTileTexture();

    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 1.0 });
    const ceilingMat = new THREE.MeshStandardMaterial({ map: ceilingTex, roughness: 0.5 });
    const metalMat = new THREE.MeshStandardMaterial({ map: metalTex, roughness: 0.3, metalness: 0.8 });

    // Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Ceiling
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 4.5;
    scene.add(ceiling);

    // Walls
    const fwLeft = new THREE.Mesh(new THREE.BoxGeometry(8, 4.5, 0.5), wallMat); fwLeft.position.set(-7, 2.25, -6);
    const fwRight = new THREE.Mesh(new THREE.BoxGeometry(8, 4.5, 0.5), wallMat); fwRight.position.set(7, 2.25, -6);
    const fwTop = new THREE.Mesh(new THREE.BoxGeometry(6, 1.5, 0.5), wallMat); fwTop.position.set(0, 3.75, -6);
    scene.add(fwLeft, fwRight, fwTop);

    const createSideWall = (x: number) => {
        const group = new THREE.Group();
        const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.5, 5), wallMat); w1.position.set(x, 2.25, 3);
        const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.5, 5), wallMat); w2.position.set(x, 2.25, -4);
        group.add(w1, w2);
        return group;
    };
    scene.add(createSideWall(-5)); 
    scene.add(createSideWall(5)); 

    // --- DETAILED DOORS ---
    const createDoorAssembly = (x: number, isLeft: boolean) => {
        const group = new THREE.Group();
        group.position.set(x, 0, 0);

        // Frame
        const frameV1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.5, 0.8), metalMat); frameV1.position.set(0, 2.25, 1.5);
        const frameV2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.5, 0.8), metalMat); frameV2.position.set(0, 2.25, -1.5);
        const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 3.8), metalMat); frameTop.position.set(0, 4.15, 0);
        group.add(frameV1, frameV2, frameTop);

        // The Door Plate
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.2, 2.8), metalMat);
        plate.position.set(0, 5.5, 0); // Start Open (High)
        
        // Hazard Stripes on Door
        const stripes = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), new THREE.MeshBasicMaterial({color: 0xffff00}));
        stripes.rotation.y = isLeft ? Math.PI/2 : -Math.PI/2;
        stripes.position.x = isLeft ? 0.11 : -0.11;
        stripes.position.y = 0;
        plate.add(stripes);

        group.add(plate);

        // Button Panel
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.4), new THREE.MeshStandardMaterial({color: 0x333333}));
        // Position panel on the wall slightly towards player from door
        panel.position.set(isLeft ? 0.4 : -0.4, 1.5, 2.0); 
        
        const btn = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, 0.2), new THREE.MeshBasicMaterial({color: 0x00ff00}));
        btn.position.set(isLeft ? 0.05 : -0.05, 0, 0);
        panel.add(btn);
        
        group.add(panel);

        return { group, plate, btn };
    };

    const leftAssy = createDoorAssembly(-4.8, true);
    leftDoorMeshRef.current = leftAssy.plate;
    leftButtonRef.current = leftAssy.btn;
    scene.add(leftAssy.group);

    const rightAssy = createDoorAssembly(4.8, false);
    rightDoorMeshRef.current = rightAssy.plate;
    rightButtonRef.current = rightAssy.btn;
    scene.add(rightAssy.group);
    
    // --- DESK & PROPS ---
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, 0, -3.5);
    const deskMesh = new THREE.Mesh(new THREE.BoxGeometry(6, 0.2, 2.5), new THREE.MeshStandardMaterial({color: 0x3d2817, roughness: 0.6})); // Wood
    deskMesh.position.y = 1.0;
    deskMesh.receiveShadow = true;
    deskGroup.add(deskMesh);

    // Papers
    for(let i=0; i<5; i++) {
        const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshBasicMaterial({color: 0xffffff}));
        paper.rotation.x = -Math.PI/2;
        paper.rotation.z = Math.random();
        paper.position.set((Math.random()-0.5)*3, 1.11, (Math.random()-0.5)*1.5);
        deskGroup.add(paper);
    }
    
    // Cup
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.25), new THREE.MeshStandardMaterial({color: 0xcc0000}));
    cup.position.set(1.5, 1.22, 0);
    deskGroup.add(cup);

    // Fan
    const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.2), metalMat);
    fanBase.position.set(-1.8, 1.1, 0);
    const blades = new THREE.Group();
    blades.position.set(-1.8, 1.3, 0);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.15), metalMat);
    const b2 = b1.clone(); b2.rotation.y = Math.PI/2;
    blades.add(b1, b2);
    deskGroup.add(fanBase, blades);
    fanBladeRef.current = blades;
    scene.add(deskGroup);

    // Posters
    const posterGeo = new THREE.PlaneGeometry(1.5, 2);
    const p1 = new THREE.Mesh(posterGeo, new THREE.MeshBasicMaterial({color: 0x111122})); // Placeholder for "Celebrate"
    p1.position.set(0, 3, -5.95);
    scene.add(p1);

    // --- LIGHTS ---
    const ambient = new THREE.AmbientLight(0xffffff, 0.1); // Very dark ambient
    scene.add(ambient);

    // Desk Lamp (Simulated)
    const deskLamp = new THREE.PointLight(0xffaa55, 0.2, 5);
    deskLamp.position.set(0, 2, -3);
    scene.add(deskLamp);

    // Flashlight
    const flash = new THREE.SpotLight(0xffffff, 0, 50, Math.PI / 5, 0.8, 1);
    flash.position.copy(camera.position);
    flash.target.position.set(0, 1.5, -5);
    flash.castShadow = true;
    scene.add(flash);
    scene.add(flash.target);
    flashlightRef.current = flash;

    Object.values(AnimatronicType).forEach(type => {
        const mesh = createAnimatronicMesh(type as AnimatronicType);
        scene.add(mesh);
        animatronicModelsRef.current.set(type as AnimatronicType, mesh);
    });

    const handleResize = () => {
        if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
        cameraRef.current.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    let frameId: number;
    const animate = () => {
        frameId = requestAnimationFrame(animate);
        const cam = cameraRef.current;
        const flash = flashlightRef.current;
        const state = gameStateRef.current;

        if (fanBladeRef.current) fanBladeRef.current.rotation.y -= 0.15;

        // Animate Doors (Vertical Slide)
        if (leftDoorMeshRef.current) {
             const targetY = state.leftDoorClosed ? 2.1 : 5.5;
             leftDoorMeshRef.current.position.y += (targetY - leftDoorMeshRef.current.position.y) * 0.15;
        }
        if (rightDoorMeshRef.current) {
             const targetY = state.rightDoorClosed ? 2.1 : 5.5;
             rightDoorMeshRef.current.position.y += (targetY - rightDoorMeshRef.current.position.y) * 0.15;
        }
        
        if (cam && flash) {
            let targetPos = new THREE.Vector3(0, 1.6, 0);
            let targetRot = new THREE.Euler(0, 0, 0);
            let targetFov = 85;
            
            if (!state.jumpscareActive) {
                if (state.view === ViewDirection.LEFT) {
                    targetPos.set(-2.0, 1.5, 0.5); 
                    targetRot.set(0, 0.8, 0);
                    targetFov = 65;
                } else if (state.view === ViewDirection.RIGHT) {
                    targetPos.set(2.0, 1.5, 0.5);
                    targetRot.set(0, -0.8, 0);
                    targetFov = 65;
                }
            } else {
                 // JUMPSCARE ANIMATION
                 targetPos.x += (Math.random() - 0.5) * 1.5;
                 targetPos.y += (Math.random() - 0.5) * 1.5;
                 targetPos.z += (Math.random() - 0.5) * 0.5;
                 targetRot.x += (Math.random() - 0.5) * 0.5;
                 targetRot.y += (Math.random() - 0.5) * 0.5;
                 targetRot.z += (Math.random() - 0.5) * 0.5;
                 targetFov = 60 + Math.random() * 20;

                 if (state.jumpscareActive) {
                     const mesh = animatronicModelsRef.current.get(state.jumpscareActive);
                     if (mesh) {
                         mesh.position.z += 0.05; 
                         mesh.scale.setScalar(1 + Math.random() * 0.1);
                     }
                 }
            }

            cam.position.lerp(targetPos, 0.2); 
            cam.rotation.x += (targetRot.x - cam.rotation.x) * 0.2;
            cam.rotation.y += (targetRot.y - cam.rotation.y) * 0.2;
            cam.rotation.z += (targetRot.z - cam.rotation.z) * 0.2;
            cam.fov += (targetFov - cam.fov) * 0.2;
            cam.updateProjectionMatrix();

            // Light logic
            let lightOn = state.flashlightOn && state.power > 0 && !state.monitorOpen && !state.jumpscareActive;
            flash.intensity = lightOn ? 2.0 : 0;
            const vector = new THREE.Vector3(0, 0, -1);
            vector.applyQuaternion(cam.quaternion);
            flash.position.copy(cam.position);
            flash.target.position.copy(cam.position).add(vector.multiplyScalar(5));
            flash.target.updateMatrixWorld();
            
        }

        if (rendererRef.current && sceneRef.current && cameraRef.current) {
            rendererRef.current.render(sceneRef.current, cameraRef.current);
        }
    };
    animate();

    return () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', handleResize);
        mountRef.current?.removeChild(renderer.domElement);
        renderer.dispose();
    };
  }, [updateVisuals]); 

  // -- TOXICITY, POWER & TIME LOGIC --
  useEffect(() => {
     const interval = setInterval(() => {
         const state = gameStateRef.current;
         if (state.jumpscareActive) return; 

         // Initialize Audio on first interval interaction attempt
         initAudio();

         // Time Progression
         setTime(t => {
             const nextTime = t + 1;
             // Calculate hour based on GAME_DURATION_SECONDS
             // 0 = 12am, Duration = 6am
             const hour = Math.floor((nextTime / GAME_DURATION_SECONDS) * 6);
             if (hour >= 6) {
                 onVictory();
             }
             return nextTime;
         });

         // Toxicity
         if (state.maskOn) {
             setMaskToxicity(t => Math.min(100, t + 1));
             if (state.maskToxicity > 70) playSoundCue('ALARM');
             if (state.maskToxicity >= 100) triggerJumpscare(AnimatronicType.TOY_BONNIE, "SUFFOCATION (Mask on too long)");
         } else {
             setMaskToxicity(t => Math.max(0, t - 2));
         }

         let currentUsage = 1; 
         if (state.view !== ViewDirection.CENTER) currentUsage += 1;
         if (state.monitorOpen) currentUsage += 2;
         if (state.leftDoorClosed) currentUsage += 3; 
         if (state.rightDoorClosed) currentUsage += 3; 
         if (state.flashlightOn) currentUsage += 1;
         
         setUsage(currentUsage);

         if (state.power <= 0) {
             setLeftDoorClosed(false);
             setRightDoorClosed(false);
             setFlashlightOn(false);
             setMonitorOpen(false);
             return;
         }
         setPower(p => Math.max(0, p - 0.15 * currentUsage));
     }, 1000);
     return () => clearInterval(interval);
  }, [triggerJumpscare, onVictory]);

  // -- PUPPET MUSIC BOX LOGIC --
  useEffect(() => {
      const musicInterval = setInterval(() => {
          const state = gameStateRef.current;
          if (state.power <= 0 || state.jumpscareActive) return;

          // PAUSE IF PHONE ACTIVE
          if (state.phoneActive) return;

          if (isWindingRef.current) {
              setMusicBoxLevel(prev => Math.min(100, prev + 1.5));
          } else {
              setMusicBoxLevel(prev => Math.max(0, prev - 0.25 - (night * 0.05))); // Harder each night
          }

          if (state.musicBoxLevel <= 0) {
              triggerJumpscare(AnimatronicType.THE_PUPPET, "THE PUPPET (Music Box Ran Out)");
          }
      }, 100);

      return () => clearInterval(musicInterval);
  }, [triggerJumpscare, night]);

  // -- AI LOGIC --
  useEffect(() => {
    // Tick Rate gets slightly faster each night? Or keep fixed tick but higher aggression.
    const tickRate = Math.max(1000, 5000 - (night * 300));

    const tick = setInterval(() => {
        const state = gameStateRef.current;
        if (state.power <= 0 || state.jumpscareActive) return; 

        // SAFE TIME LOGIC: Nothing moves until 2 AM
        const currentHour = Math.floor((state.time / GAME_DURATION_SECONDS) * 6);
        if (currentHour < 2) return;

        const anims = animatronicsRef.current;
        
        if (state.musicBoxLevel < 20) playSoundCue('ALARM');

        anims.forEach(anim => {
            if (anim.id === AnimatronicType.THE_PUPPET) return; 

            // Standard Movement
            if (Math.random() * 20 < anim.aggression) {
                if (anim.path === ViewDirection.CENTER) {
                    if (anim.position < AnimatronicPosition.DOOR_ZONE) anim.position += 1;
                } else {
                    if (anim.position < AnimatronicPosition.DOOR_ZONE) {
                        anim.position += 1;
                    }
                }
            }

            // --- AUDIO CUES ---
            if (anim.position === AnimatronicPosition.DOOR_ZONE) {
                if (anim.path === ViewDirection.LEFT) {
                    if (state.leftDoorClosed) {
                        anim.position = AnimatronicPosition.FAR; 
                        playSoundCue('STEP', -0.8); 
                    } else if (state.view === ViewDirection.LEFT) {
                        if (anim.id === AnimatronicType.NIGHTMARE_BONNIE) {
                             if (Math.random() > 0.3) playSoundCue('BREATH', -0.8);
                        } else {
                             if (Math.random() > 0.5) playSoundCue('BREATH', -0.8);
                        }
                    }
                }
                else if (anim.path === ViewDirection.RIGHT) {
                    if (state.rightDoorClosed) {
                        anim.position = AnimatronicPosition.FAR;
                        playSoundCue('STEP', 0.8);
                    } else if (state.view === ViewDirection.RIGHT) {
                        if (anim.id === AnimatronicType.ECHO_FREDDY) {
                             if (Math.random() > 0.3) playSoundCue('SCRAPE', 0.8);
                        } else {
                             if (Math.random() > 0.5) playSoundCue('STEP', 0.8);
                        }
                    }
                }
            }
        });
        updateVisuals();
    }, tickRate); 

    const checkDeath = setInterval(() => {
        const state = gameStateRef.current;
        if (state.power <= 0 || state.jumpscareActive) return;
        
        // SAFE TIME LOGIC: No kills until 2 AM
        const currentHour = Math.floor((state.time / GAME_DURATION_SECONDS) * 6);
        if (currentHour < 2) return;

        const anims = animatronicsRef.current;
        anims.forEach(anim => {
            if (anim.id === AnimatronicType.THE_PUPPET) return;

            if (anim.position === AnimatronicPosition.DOOR_ZONE) {
                if (anim.path === ViewDirection.LEFT) {
                     if (!state.leftDoorClosed) {
                         anim.moveTimer++;
                         if (anim.moveTimer > (15 - night)) triggerJumpscare(anim.id, anim.name); 
                     } else {
                         anim.moveTimer = 0; 
                     }
                }
                else if (anim.path === ViewDirection.RIGHT) {
                    if (!state.rightDoorClosed) {
                        anim.moveTimer++;
                        if (state.monitorOpen) anim.moveTimer += 2;
                        if (anim.moveTimer > (15 - night)) triggerJumpscare(anim.id, anim.name);
                    } else {
                        anim.moveTimer = 0;
                    }
                }
                else if (anim.path === ViewDirection.CENTER) {
                     anim.moveTimer++;
                     if (anim.id === AnimatronicType.FOXY) {
                         if (state.view === ViewDirection.CENTER && state.flashlightOn && !state.monitorOpen) {
                              if (Math.random() > 0.2) anim.position = AnimatronicPosition.FAR;
                         } else if (anim.moveTimer > (12 - night)) {
                             triggerJumpscare(anim.id, "Foxy (Use Flashlight!)");
                         }
                     } else {
                         if (state.maskOn) {
                             if (Math.random() > 0.1) anim.position = AnimatronicPosition.HIDDEN;
                         } else if (anim.moveTimer > (12 - night)) {
                             triggerJumpscare(anim.id, `${anim.name} (Use Mask!)`);
                         }
                     }
                }
            } else {
                anim.moveTimer = 0;
            }
        });
        updateVisuals();
    }, 500);

    return () => {
        clearInterval(tick);
        clearInterval(checkDeath);
    };
  }, [updateVisuals, triggerJumpscare, night]); 

  const setZoom = (dir: ViewDirection) => {
      if (monitorOpen || jumpscareActive) return;
      setView(dir);
      setFlashlightOn(false); 
      initAudio();
  };

  const toggleDoor = (side: 'left' | 'right') => {
      if (power <= 0 || jumpscareActive) return;
      if (side === 'left') setLeftDoorClosed(prev => !prev);
      if (side === 'right') setRightDoorClosed(prev => !prev);
      playSoundCue('DOOR_MOVE', side === 'left' ? -0.8 : 0.8);
  };

  const toggleMask = useCallback(() => {
      if (jumpscareActive) return;
      if (monitorOpen) setMonitorOpen(false); // Mask force closes monitor
      setFlashlightOn(false); 
      setMaskOn(prev => !prev);
      playSoundCue('MASK_MOVE');
  }, [jumpscareActive, monitorOpen]);

  const toggleMonitor = () => {
      if (maskOn || jumpscareActive) return; 
      if (power <= 0) return;
      setMonitorOpen(prev => !prev);
      setFlashlightOn(false);
      playSoundCue('MONITOR_FLIP');
  };

  const handleLight = (active: boolean) => {
      if (power <= 0 || jumpscareActive) return;
      if (monitorOpen) return;
      setFlashlightOn(active);
      if (active) playSoundCue('LIGHT_CLICK');
  };

  const startWinding = () => { if (!jumpscareActive) isWindingRef.current = true; };
  const stopWinding = () => { isWindingRef.current = false; };

  // Calculate Hour for Display
  const currentHour = Math.floor((time / GAME_DURATION_SECONDS) * 6);
  const displayHour = currentHour === 0 ? 12 : currentHour;

  return (
    <div className="relative w-full h-full bg-black select-none">
      <div ref={mountRef} className={`w-full h-full transition-opacity duration-100`} />

      {/* CLOCK & NIGHT INDICATOR */}
      {!jumpscareActive && (
          <div className="absolute top-4 right-4 text-right z-30 font-mono text-white opacity-80 pointer-events-none">
              <div className="text-3xl font-bold">{displayHour} AM</div>
              <div className="text-xl">Night {night}</div>
          </div>
      )}

      {/* JUMPSCARE OVERLAY */}
      {jumpscareActive && (
          <div className="absolute inset-0 z-[60] flex items-center justify-center overflow-hidden pointer-events-none">
              <div className="absolute inset-0 bg-red-900 mix-blend-overlay animate-pulse opacity-50"></div>
          </div>
      )}

      {/* MONITOR OVERLAY */}
      {monitorOpen && !jumpscareActive && (
          <div className="absolute inset-0 z-50 bg-gray-900/90 border-8 border-gray-700 p-4 flex flex-col backdrop-blur-sm">
               <div className="flex-1 relative border-2 border-green-900 overflow-hidden flex flex-col items-center justify-center p-8 bg-black/80">
                   {/* SCANLINES */}
                   <div className="absolute inset-0 pointer-events-none opacity-20" style={{background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 2px, 3px 100%'}}></div>
                   
                   <div className="absolute top-4 left-4 text-green-500 font-mono text-2xl animate-pulse">CAM 11 - PRIZE CORNER (LIVE)</div>
                   
                   <div className="z-10 w-full max-w-md bg-gray-900 border-4 border-gray-600 p-6 flex flex-col items-center gap-6 shadow-2xl">
                        <div className="w-full flex justify-between text-white font-mono text-xl">
                            <span>MUSIC BOX</span>
                            <span className={`${musicBoxLevel < 20 ? 'text-red-500 animate-ping' : 'text-green-500'}`}>
                                {Math.floor(musicBoxLevel)}%
                            </span>
                        </div>
                        <div className="w-full h-8 bg-gray-800 border border-gray-500 rounded-full overflow-hidden">
                            <div 
                                className={`h-full transition-all duration-200 ${
                                    musicBoxLevel > 60 ? 'bg-green-500' : 
                                    musicBoxLevel > 20 ? 'bg-yellow-500' : 'bg-red-600'
                                }`}
                                style={{ width: `${musicBoxLevel}%` }}
                            ></div>
                        </div>
                        
                        <div className="w-32 h-32 relative group cursor-pointer"
                             onMouseDown={startWinding}
                             onMouseUp={stopWinding}
                             onMouseLeave={stopWinding}
                             onTouchStart={startWinding}
                             onTouchEnd={stopWinding}
                        >
                             <div 
                                className={`w-full h-full rounded-full border-4 border-dashed border-white opacity-50 ${isWindingRef.current ? 'animate-spin' : ''}`}
                                style={{ animationDuration: '1s' }}
                             ></div>
                             <div className="absolute inset-0 flex items-center justify-center text-white text-4xl font-horror group-hover:scale-110 transition-transform">
                                 ♫
                             </div>
                        </div>
                        <p className="text-gray-400 font-mono text-sm">PRESS AND HOLD</p>
                   </div>
               </div>
               <div className="h-16 flex items-center justify-between text-green-500 font-mono mt-2">
                   <span>SYSTEM: ONLINE</span>
                   <button onClick={toggleMonitor} className="px-4 py-2 border border-green-500 hover:bg-green-900 font-bold">CLOSE MONITOR</button>
               </div>
          </div>
      )}

      {/* AMBIENCE */}
      <div className="absolute inset-0 pointer-events-none z-10">
          <div className={`absolute inset-0 bg-[radial-gradient(circle,transparent_40%,#000_100%)] transition-opacity duration-500 ${view === ViewDirection.CENTER ? 'opacity-80' : 'opacity-40'}`}></div>
          {power <= 0 && <div className="absolute inset-0 bg-black opacity-90"></div>}
      </div>

      {/* TOXICITY WARNING */}
      {maskToxicity > 1 && !jumpscareActive && (
           <div className="absolute inset-0 z-40 pointer-events-none mix-blend-multiply" style={{
               background: `radial-gradient(circle, transparent ${100 - maskToxicity}%, #330000 150%)`,
               opacity: maskToxicity / 100
           }}>
           </div>
      )}
      {maskToxicity > 50 && !jumpscareActive && (
           <div className="absolute top-1/4 left-1/2 -translate-x-1/2 z-40">
               <div className={`w-64 h-8 border-2 border-red-900 bg-black`}>
                   <div className={`h-full bg-red-600 ${maskToxicity > 80 ? 'animate-pulse' : ''}`} style={{width: `${maskToxicity}%`}}></div>
               </div>
               <p className="text-red-500 text-center font-mono mt-1 font-bold animate-pulse">TOXICITY RISING</p>
           </div>
      )}

      {/* --- ZONES --- */}
      {view === ViewDirection.CENTER && !monitorOpen && !jumpscareActive && (
          <>
            <div 
                className="absolute top-0 left-0 w-1/5 h-full z-20 cursor-pointer hover:bg-blue-900/10 transition-colors flex items-center justify-start pl-4 group"
                onClick={() => setZoom(ViewDirection.LEFT)}
            >
                <div className="text-blue-500 opacity-0 group-hover:opacity-100 font-mono border border-blue-500 bg-black/50 p-2">
                    &lt; LEFT HALL
                </div>
            </div>
            <div 
                className="absolute top-0 right-0 w-1/5 h-full z-20 cursor-pointer hover:bg-blue-900/10 transition-colors flex items-center justify-end pr-4 group"
                onClick={() => setZoom(ViewDirection.RIGHT)}
            >
                <div className="text-blue-500 opacity-0 group-hover:opacity-100 font-mono border border-blue-500 bg-black/50 p-2">
                    RIGHT HALL &gt;
                </div>
            </div>
          </>
      )}

      {view !== ViewDirection.CENTER && !monitorOpen && !jumpscareActive && (
           <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 z-30">
               <button 
                onClick={() => setZoom(ViewDirection.CENTER)}
                className="px-6 py-2 border border-gray-500 text-gray-300 bg-black/80 hover:bg-white hover:text-black font-mono transition-colors"
               >
                   RETURN TO CENTER
               </button>
           </div>
      )}

      {/* --- DOOR CONTROLS (Only visible when Zoomed) --- */}
      {view === ViewDirection.LEFT && !monitorOpen && !jumpscareActive && (
           <div className="absolute top-1/2 left-24 transform -translate-y-1/2 z-30">
               <button 
                  onMouseDown={() => toggleDoor('left')}
                  className={`w-32 h-32 rounded-full border-4 flex items-center justify-center font-bold text-2xl shadow-[0_0_25px_red]
                  ${leftDoorClosed ? 'bg-red-900 border-red-500 text-white' : 'bg-gray-800 border-green-500 text-green-500'}`}
               >
                   {leftDoorClosed ? "LOCKED" : "CLOSE"}
               </button>
           </div>
      )}
      {view === ViewDirection.RIGHT && !monitorOpen && !jumpscareActive && (
           <div className="absolute top-1/2 right-24 transform -translate-y-1/2 z-30">
               <button 
                  onMouseDown={() => toggleDoor('right')}
                  className={`w-32 h-32 rounded-full border-4 flex items-center justify-center font-bold text-2xl shadow-[0_0_25px_red]
                  ${rightDoorClosed ? 'bg-red-900 border-red-500 text-white' : 'bg-gray-800 border-green-500 text-green-500'}`}
               >
                   {rightDoorClosed ? "LOCKED" : "CLOSE"}
               </button>
           </div>
      )}

      {/* --- HUD --- */}
      {!jumpscareActive && (
        <div className="absolute bottom-0 left-0 w-full h-full pointer-events-none z-20 flex flex-col justify-between p-6">
            <div className="flex justify-between items-start">
                <div className="border-2 border-gray-500 bg-black/50 p-4">
                    <div className="text-white font-mono text-xl mb-1">POWER: {Math.floor(power)}%</div>
                    <div className="flex gap-1">
                        <span className="text-gray-400 text-sm">USAGE:</span>
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className={`w-4 h-4 ${i < usage ? 'bg-green-500' : 'bg-gray-700'}`}></div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex justify-center items-end gap-4 pointer-events-auto mb-4">
                <div className="flex flex-col gap-2 items-center bg-black/80 p-4 rounded-xl border border-gray-700">
                    <div className="flex gap-4">
                        <button 
                            onMouseDown={() => handleLight(true)} 
                            onMouseUp={() => handleLight(false)}
                            onTouchStart={() => handleLight(true)}
                            onTouchEnd={() => handleLight(false)}
                            className={`w-24 h-24 rounded-full border-4 font-bold text-xl select-none ${flashlightOn ? 'bg-yellow-200 text-black shadow-[0_0_30px_yellow]' : 'bg-gray-700 text-gray-300'}`}
                        >
                            LIGHT
                        </button>
                        <button 
                            onClick={toggleMask}
                            className={`w-24 h-24 rounded-full border-4 font-bold text-xl select-none ${maskOn ? 'bg-red-900 text-white border-red-500' : 'bg-gray-700 text-gray-300'}`}
                        >
                            MASK
                        </button>
                    </div>
                    <button 
                        onClick={toggleMonitor}
                        className="w-full py-3 bg-gray-800 border border-gray-500 text-gray-300 hover:bg-gray-700 font-mono text-lg font-bold select-none"
                    >
                        {monitorOpen ? "CLOSE MONITOR" : "OPEN MONITOR"}
                    </button>
                </div>
            </div>
        </div>
      )}
      
      <div className="absolute inset-0 pointer-events-none opacity-5 mix-blend-overlay bg-[url('https://media.giphy.com/media/oEI9uBYSzLpBK/giphy.gif')] bg-cover"></div>
    </div>
  );
};

export default GameLoop;