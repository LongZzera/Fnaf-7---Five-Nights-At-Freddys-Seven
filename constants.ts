import { Animatronic, AnimatronicType, ViewDirection, AnimatronicPosition, Language } from './types';

export const INITIAL_ANIMATRONICS: Animatronic[] = [
  {
    id: AnimatronicType.TOY_BONNIE,
    name: 'Toy Bonnie',
    aggression: 5,
    position: AnimatronicPosition.HIDDEN,
    path: ViewDirection.CENTER,
    moveTimer: 0
  },
  {
    id: AnimatronicType.TOY_CHICA,
    name: 'Toy Chica',
    aggression: 6,
    position: AnimatronicPosition.HIDDEN,
    path: ViewDirection.CENTER,
    moveTimer: 0
  },
  {
    id: AnimatronicType.FOXY,
    name: 'Foxy',
    aggression: 4,
    position: AnimatronicPosition.HIDDEN,
    path: ViewDirection.CENTER,
    moveTimer: 0
  },
  {
    id: AnimatronicType.ECHO_FREDDY,
    name: 'Echo Freddy',
    aggression: 8,
    position: AnimatronicPosition.HIDDEN,
    path: ViewDirection.RIGHT,
    moveTimer: 0
  },
  {
    id: AnimatronicType.NIGHTMARE_BONNIE,
    name: 'Nightmare Bonnie',
    aggression: 7,
    position: AnimatronicPosition.HIDDEN,
    path: ViewDirection.LEFT,
    moveTimer: 0
  }
];

export const GAME_DURATION_SECONDS = 360; // 6 minutes for a "night"
export const TICK_RATE_MS = 5000; // Base AI tick rate
export const POWER_drain_RATE_MS = 1000; // Power updates every second

export const PHONE_SCRIPTS: Record<number, Record<Language, string>> = {
  1: {
    EN: "Uh… hello? Hello, hello! So… welcome to your first night at the Freddy Fazbear Entertainment distribution facility. Yeah, I know, it doesn’t look like a normal pizzeria… because it isn’t. This place mixes old security systems with… newer experimental ones. You’ll notice doors on your left and right — those are manual. Use them only if you hear something close. In front of you is the main corridor. You can keep an eye on it, or use the camera system when needed. Oh, and the mask on your desk? Some of the animatronics still think you’re one of them… the mask helps with that. Nothing should really happen until around 2AM, so… just listen, get used to the sounds. I’ll check in tomorrow. Good luck.",
    PT: "Ah… alô? Alô, alô! Então… bem-vindo à sua primeira noite na instalação de distribuição da Freddy Fazbear Entertainment. Eu sei, não parece uma pizzaria normal… porque não é. Esse lugar mistura sistemas antigos de segurança com… alguns experimentais mais novos. Você vai notar portas à esquerda e à direita — elas são manuais. Use apenas se ouvir algo bem perto. Na sua frente fica o corredor principal. Dá pra observar direto ou usar o sistema de câmeras. Ah, e a máscara na sua mesa? Alguns animatrônicos ainda acham que você é um deles… a máscara ajuda nisso. Até umas 2 da manhã nada deve acontecer, então… escute, se acostume com os sons. Eu ligo amanhã. Boa sorte."
  },
  2: {
    EN: "Hey, it’s me again. So… you probably noticed the building feels… tighter at night. The animatronics start moving a little more after 2AM. Some of them prefer the hallway. Others… the side vents. When you zoom in on the vents, listen carefully. If you hear breathing — don’t panic. Just close the door. Oh, and one more thing… silence isn’t always safe here. Too quiet usually means something is waiting. Anyway, see you on Night 3.",
    PT: "Oi, sou eu de novo. Você deve ter percebido que o prédio fica… mais apertado durante a noite. Depois das 2 da manhã, os animatrônicos começam a se mover mais. Alguns preferem o corredor. Outros… as ventilações laterais. Quando você der zoom nas ventilações, escute com atenção. Se ouvir respiração — não entre em pânico. Só feche a porta. Ah, e mais uma coisa… silêncio demais aqui nunca é bom. Geralmente significa que algo está esperando. Enfim… até a Noite 3."
  },
  3: {
    EN: "Okay… things might feel different tonight. Some of the older models don’t react well to light anymore. The mask still works — most of the time. But don’t rely on it too much. There’s… one animatronic we don’t have proper documentation on. If you hear sounds, but don’t see anything — trust your ears. They told us this place was safe again. I’m… starting to doubt that. Good luck.",
    PT: "Ok… hoje as coisas podem parecer diferentes. Alguns modelos antigos já não reagem tão bem à luz. A máscara ainda funciona — na maioria das vezes. Mas não confie só nela. Existe… um animatrônico aqui que não tem documentação oficial. Se você ouvir algo, mas não ver nada — confie nos seus ouvidos. Disseram pra gente que esse lugar era seguro de novo. Eu… começo a duvidar. Boa sorte."
  },
  4: {
    EN: "Hey… listen carefully tonight. They’re learning how you play. If you stare too long at one place, they move somewhere else. If you use the cameras too much… they notice. The power system wasn’t designed for all this equipment. If it goes out — there’s nothing I can do for you. Just… stay alert.",
    PT: "Ei… escuta com atenção hoje. Eles estão aprendendo como você joga. Se você olhar tempo demais pra um lugar, eles mudam de rota. Se usar muito as câmeras… eles percebem. O sistema de energia não foi feito pra tudo isso ligado. Se acabar — não tem muito o que fazer. Só… fique atento."
  },
  5: {
    EN: "Uh… I wasn’t sure if I should call tonight. This building wasn’t meant to be reopened. What happened here wasn’t an accident. The systems were mixed on purpose. If you make it through tonight… Maybe you’ll understand why Night 6 exists. I… hope you’re still there in the morning.",
    PT: "Ah… eu não tinha certeza se devia ligar hoje. Esse prédio nunca deveria ter sido reaberto. O que aconteceu aqui não foi um acidente. Os sistemas foram misturados de propósito. Se você sobreviver essa noite… Talvez entenda por que a Noite 6 existe. Eu… espero que você ainda esteja aí de manhã."
  },
  6: {
    EN: "…You weren’t supposed to come back. Whatever is here now — it’s not just machines anymore. They listen. They remember. Good luck… you’ll need it.",
    PT: "…Você não deveria ter voltado. O que existe aqui agora… não são só máquinas. Eles escutam. Eles lembram. Boa sorte… você vai precisar."
  }
};