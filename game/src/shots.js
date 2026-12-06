// shots.js — deterministic screenshot poses (cover / play / puzzle / end).
// Each pose forces exact game state and main.js renders one frozen frame
// from it, so the same pose always produces the same pixels. Poses set the
// dialogue line directly instead of playing through the talk() flow — the
// frame is a still, not a playthrough. The setGlow calls only mark which
// spot the pose is about; the live hover glow comes from the parked cursor,
// so they change no pixels.
export const SHOT_POSES = {
  cover(api) {
    api.setState('playing');
    api.inventory.add('stamp');
    api.inventory.add('drawerKey');
    api.dialogue.talk('postman');
    api.dialogue.lines = ['Pak Pos: Ambil kunci laci ini. Surat terakhir ada di dalam.'];
    api.dialogue.index = 0;
    api.dialogue.active = true;
    api.hotspots.setGlow('mailbox');
    api.postman.x = 640;
  },

  play(api) {
    api.setState('playing');
    api.inventory.add('stamp');
    api.dialogue.lines = ['Pak Pos: Ah... perangko itu. Aku ingat kamu sekarang.'];
    api.dialogue.index = 0;
    api.dialogue.active = true;
    api.hotspots.setGlow('wallClock');
    api.postman.x = 960;
    api.postman.walking = true;
  },

  puzzle(api) {
    api.setState('playing');
    api.inventory.add('stamp');
    api.inventory.add('drawerKey');
    api.dialogue.lines = ['Laci terbuka! Surat terakhir ada di dalam...'];
    api.dialogue.index = 0;
    api.dialogue.active = true;
    api.hotspots.markUsed('drawer');
    api.hotspots.setGlow('drawer');
    api.postman.x = 640;
  },

  end(api) {
    api.setState('won');
    api.inventory.add('stamp');
    api.inventory.add('drawerKey');
    // No dialogue box under the win overlay: the overlay carries the
    // message, so the lines stay loaded but inactive.
    api.dialogue.lines = [
      'SURAT TERAKHIR DITEMUKAN!',
      'Pak Pos akhirnya bisa beristirahat. TAMAT.'
    ];
    api.dialogue.index = 0;
    api.dialogue.active = false;
    api.hotspots.markUsed('drawer');
    api.postman.x = 640;
  }
};
