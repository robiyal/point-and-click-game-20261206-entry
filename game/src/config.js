// config.js — all constants for KANTOR POS HANTU: palette, fonts, hotspots,
// inventory items and every dialogue line (Indonesian). No functions.
export const CONFIG = {
  canvas: { width: 1280, height: 720 },
  palette: {
    dusk: '#F59E0B',
    duskDeep: '#B45309',
    wood: '#7C4A21',
    woodDark: '#5A3416',
    ghost: '#22D3EE',
    cream: '#FFF7E6',
    dark: '#1F130B',
    ink: '#2B1A0E',
    gold: '#FBBF24'
  },
  fonts: {
    label: 'bold 30px Georgia, serif',
    dialogue: '30px Georgia, serif',
    title: 'bold 46px Georgia, serif',
    hint: '26px Georgia, serif',
    small: '24px Georgia, serif'
  },
  walkSpeed: 260,
  postman: { startX: 640, startY: 440, height: 190 },
  cat: { x: 790, y: 400 },
  hotspots: {
    mailbox: { id: 'mailbox', label: 'KOTAK SURAT', x: 80, y: 290, w: 180, h: 220 },
    wallClock: { id: 'wallClock', label: 'JAM DINDING', x: 1050, y: 90, w: 140, h: 140 },
    drawer: { id: 'drawer', label: 'LACI MEJA', x: 720, y: 470, w: 140, h: 90 }
  },
  items: {
    stamp: { id: 'stamp', name: 'PERANGKO' },
    drawerKey: { id: 'drawerKey', name: 'KUNCI LACI' }
  },
  dialogue: {
    greetNoStamp: [
      'Pak Pos: Surat tanpa perangko tak bisa jalan, Nak.',
      'Pak Pos: Ambil perangko dari kotak surat itu dulu.'
    ],
    greetHasStamp: [
      'Pak Pos: Ah... perangko itu. Aku ingat kamu sekarang.',
      'Pak Pos: Surat ini untuk seseorang yang sudah lama menunggu.',
      'Pak Pos: Ambil kunci laci ini. Surat terakhir ada di dalam.'
    ],
    greetRemembered: [
      'Pak Pos: Kamu sudah memberiku perangko. Laci itu menunggumu, Nak.'
    ],
    clockLook: [
      'Jam itu berhenti pukul 11:58 — saat surat terakhir ditulis.'
    ],
    drawerLocked: [
      'Laci terkunci. Butuh kunci laci.'
    ],
    drawerOpen: [
      'Kunci berputar. Laci terbuka — surat terakhir ada di dalam!'
    ],
    mailboxTake: [
      'Kamu mengambil sebuah perangko tua dari kotak surat.'
    ],
    mailboxLook: [
      'Kotak surat itu kini kosong. Hanya ada debu dan kenangan.'
    ],
    win: [
      'SURAT TERAKHIR DITEMUKAN!',
      'Pak Pos akhirnya bisa beristirahat. TAMAT.'
    ]
  },
  title: 'KANTOR POS HANTU',
  subtitle: 'Surat Terakhir'
};
