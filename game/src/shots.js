// shots.js — deterministic screenshot poses (cover/play/puzzle/end).
// Each pose forces exact game state; main.js renders one frozen frame.
export const SHOT_POSES = {
  cover(g) {
    g.setState('playing');
    g.inventory.add('stamp');
    g.inventory.add('drawerKey');
    g.dialogue.talk('postman');
    g.dialogue.lines = ['Pak Pos: Ambil kunci laci ini. Surat terakhir ada di dalam.'];
    g.dialogue.index = 0;
    g.dialogue.active = true;
    g.hotspots.setGlow('mailbox');
    g.postman.x = 640;
  },

  play(g) {
    g.setState('playing');
    g.inventory.add('stamp');
    g.dialogue.lines = ['Pak Pos: Ah... perangko itu. Aku ingat kamu sekarang.'];
    g.dialogue.index = 0;
    g.dialogue.active = true;
    g.hotspots.setGlow('wallClock');
    g.postman.x = 960;
    g.postman.walking = true;
  },

  puzzle(g) {
    g.setState('playing');
    g.inventory.add('stamp');
    g.inventory.add('drawerKey');
    g.dialogue.lines = ['Laci terbuka! Surat terakhir ada di dalam...'];
    g.dialogue.index = 0;
    g.dialogue.active = true;
    g.hotspots.markUsed('drawer');
    g.hotspots.setGlow('drawer');
    g.postman.x = 640;
  },

  end(g) {
    g.setState('won');
    g.inventory.add('stamp');
    g.inventory.add('drawerKey');
    // No dialogue box under the win overlay: the overlay carries the message.
    g.dialogue.lines = [
      'SURAT TERAKHIR DITEMUKAN!',
      'Pak Pos akhirnya bisa beristirahat. TAMAT.'
    ];
    g.dialogue.index = 0;
    g.dialogue.active = false;
    g.hotspots.markUsed('drawer');
    g.postman.x = 640;
  }
};
