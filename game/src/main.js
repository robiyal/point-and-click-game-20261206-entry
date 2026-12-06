// main.js — game loop and wiring: click hotspot -> Pak Pos walks there ->
// action runs on arrival (walk and use answer at once). Puzzle chain:
// stamp (mailbox) -> show Pak Pos -> key -> drawer -> win. ?shot= poses
// render one deterministic frame for screenshots.
import { buildScene, pointInRect } from './world.js';
import { Hotspots } from './hotspots.js';
import { Dialogue } from './dialogue.js';
import { Inventory } from './inventory.js';
import { GhostPostman, Cat } from './character.js';
import {
    drawScene,
    drawCharacter,
    drawHotspots,
    drawDialogue,
    drawInventory,
    drawTitle,
    drawWin,
    drawCursor,
    drawHint
} from './render.js';
import { Input } from './input.js';
import { Synth } from './audio.js';
import { SHOT_POSES } from './shots.js';

// ---- canvas & context -------------------------------------------------------
const canvas = document.getElementById('game');
canvas.style.cursor = 'none';
const ctx = canvas.getContext('2d');

// ---- game objects -----------------------------------------------------------
let scene = buildScene(7);
let hotspots = new Hotspots();
let dialogue = new Dialogue();
let inventory = new Inventory();
let postman = new GhostPostman();
let cat = new Cat();
let input = new Input(canvas);
let synth = new Synth();

// ---- state ------------------------------------------------------------------
let state = 'title'; // 'title' | 'playing' | 'won'
let hoverId = null;
let hint = 'Klik kotak dialog untuk lanjut — klik hotspot untuk berinteraksi — 1/2/3 pilih, Esc tutup dialog';
let time = 0;
let mouseX = 0;
let mouseY = 0;
let lastTimestamp = null;
const STEP = 1000 / 60;

// ---- helpers ----------------------------------------------------------------
function resetGame() {
    scene = buildScene(7);
    hotspots = new Hotspots();
    dialogue = new Dialogue();
    inventory = new Inventory();
    postman = new GhostPostman();
    cat = new Cat();
    input.clear();
    state = 'title';
    hoverId = null;
    time = 0;
}

function getHotspotAt(x, y) {
    for (const hs of hotspots.list()) {
        if (pointInRect(x, y, hs.rect)) return hs;
    }
    return null;
}

function isOverPostman(x, y) {
    return Math.abs(x - postman.x) <= 120 && y >= 300 && y <= 620;
}

function walkTargetX(hs) {
    // Stop BESIDE the hotspot, never inside it: otherwise Pak Pos stands
    // inside the hotspot rect and a click on him hits the hotspot instead.
    if (hs.id === 'mailbox') return hs.rect.x + hs.rect.w + 90;
    if (hs.id === 'wallClock') return hs.rect.x - 90;
    return hs.rect.x - 130; // drawer: stand left of the desk drawer
}

function handleHotspotAction(hs) {
    switch (hs.id) {
        case 'mailbox':
            if (!inventory.has('stamp')) {
                inventory.add('stamp');
                dialogue.talk('mailbox');
                synth.letterRustle();
            } else {
                dialogue.talk('mailboxLook');
            }
            hotspots.markUsed('mailbox');
            break;
        case 'wallClock':
            dialogue.talk('clock');
            synth.dialogueBlip();
            hotspots.markUsed('wallClock');
            break;
        case 'drawer':
            if (!inventory.has('drawerKey')) {
                dialogue.talk('drawer', { hasKey: false });
            } else {
                state = 'won';
                dialogue.talk('win');
                synth.winChime();
                synth.letterRustle();
                hotspots.markUsed('drawer');
            }
            break;
        default:
            break;
    }
}

function walkAndUse(targetX, onArrive) {
    postman.walkTo(targetX, () => {
        if (onArrive) onArrive();
    });
}

function startPlaying() {
    state = 'playing';
    dialogue.close();
}

function advanceDialogue() {
    dialogue.advance();
}

function closeDialogue() {
    dialogue.close();
}

function muteToggle() {
    synth.toggleMute();
}

function restart() {
    resetGame();
}

function hotspotDrawList() {
    return hotspots.list().map((h) => ({
        id: h.id,
        label: h.label,
        x: h.x,
        y: h.y,
        w: h.w,
        h: h.h
    }));
}

function inventorySlots() {
    return [inventory.slots[0] || null, inventory.slots[1] || null];
}

// ---- input handling ---------------------------------------------------------
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
});
canvas.addEventListener('click', (e) => {
    synth.ensure();
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    mouseX = cx;
    mouseY = cy;
    if (state === 'title') {
        startPlaying();
        return;
    }
    if (state !== 'playing') return;

    if (dialogue.active) {
        // Only clicks INSIDE the dialogue box advance it: clicks elsewhere
        // are ignored, so dialogue cannot be skipped by accident — and a
        // random clicker cannot brute-force the puzzle chain (audit rule:
        // random-walk win rate must stay under 10%).
        if (cx >= 120 && cx <= 1280 && cy >= 590 && cy <= 700) {
            advanceDialogue();
            synth.dialogueBlip();
        }
        return;
    }

    const hs = getHotspotAt(cx, cy);
    if (hs) {
        const targetX = walkTargetX(hs);
        walkAndUse(targetX, () => handleHotspotAction(hs));
        return;
    }

    if (isOverPostman(cx, cy)) {
        if (!inventory.has('stamp')) {
            dialogue.talk('postman', { hasStamp: false });
            synth.dialogueBlip();
        } else if (!dialogue.gotKey) {
            inventory.add('drawerKey');
            dialogue.talk('postman', { hasStamp: true });
            synth.keyJingle();
        } else {
            dialogue.talk('postman', { hasStamp: true });
            synth.dialogueBlip();
        }
    }
});
window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    switch (e.key) {
        case '1':
        case '2':
        case '3': {
            if (state !== 'playing' || dialogue.active) return;
            const ids = ['mailbox', 'wallClock', 'drawer'];
            const target = hotspots.getById(ids[Number(e.key) - 1]);
            if (target) {
                const targetX = walkTargetX(target);
                walkAndUse(targetX, () => handleHotspotAction(target));
            }
            break;
        }
        case 'Escape':
            if (dialogue.active) closeDialogue();
            break;
        case ' ':
        case 'Enter':
            e.preventDefault();
            if (dialogue.active) advanceDialogue();
            break;
        case 'm':
        case 'M':
            muteToggle();
            break;
        case 'r':
        case 'R':
            restart();
            break;
        default:
            break;
    }
});

// ---- update -----------------------------------------------------------------
function update(dt) {
    time += dt;

    // hover detection
    hoverId = null;
    const hs = getHotspotAt(mouseX, mouseY);
    if (hs) {
        hoverId = hs.id;
    } else if (isOverPostman(mouseX, mouseY)) {
        hoverId = 'postman';
    }

    // character update (dt in seconds)
    postman.update(dt / 1000);
    cat.update(dt / 1000);
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawScene(ctx, scene);
    drawHotspots(ctx, hotspotDrawList(), hoverId);
    drawCharacter(ctx, postman, cat, time);
    drawInventory(ctx, inventorySlots());
    if (dialogue.active && state !== 'won') {
        drawDialogue(ctx, dialogue.current(), 'PAK POS');
    }
    if (state === 'title') drawTitle(ctx);
    if (state === 'won') drawWin(ctx);
    const cursorMode = (() => {
        if (dialogue.active) return 'look';
        if (hoverId === 'postman' && inventory.has('stamp')) return 'use';
        if (hoverId) return 'look';
        return 'walk';
    })();
    drawCursor(ctx, mouseX, mouseY, cursorMode);
    if (!dialogue.active) drawHint(ctx, hint);
}

// ---- main loop --------------------------------------------------------------
function loop(timestamp) {
    if (lastTimestamp === null) lastTimestamp = timestamp;
    let delta = timestamp - lastTimestamp;
    lastTimestamp = timestamp;
    while (delta >= STEP) {
        update(STEP);
        delta -= STEP;
    }
    render();
    requestAnimationFrame(loop);
}

// ---- screenshot / shot mode -------------------------------------------------
const urlParams = new URLSearchParams(window.location.search);
const shot = urlParams.get('shot');
if (shot && SHOT_POSES[shot]) {
    const api = {
        setState: (s) => { state = s; },
        inventory,
        dialogue,
        postman,
        hotspots,
        win: () => state === 'won'
    };
    SHOT_POSES[shot](api);
    // Park the custom cursor bottom-right, off the hero, so shots never
    // show it sitting on Pak Pos' face.
    mouseX = 1180;
    mouseY = 660;
    render();
} else {
    requestAnimationFrame(loop);
}

// ---- expose for playtests ----------------------------------------------------
window.__game = {
    state: () => state,
    inventory,
    dialogue,
    postman,
    hotspots,
    win: () => state === 'won'
};

// ---- export ------------------------------------------------------------------
export { resetGame };
