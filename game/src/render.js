// render.js — every canvas drawing call: painted scene, ghost + cat,
// hotspot glow + labels, dialogue box, inventory strip, title/win overlays,
// custom cursor, hint bar. All text >= 26px (readable at 300px).
import { CONFIG } from './config.js';

export function drawScene(ctx, scene) {
    ctx.save();
    // Back layer - wall gradient dusk
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 720);
    wallGrad.addColorStop(0, scene.wallGradient?.top || '#ff9e4a');
    wallGrad.addColorStop(1, scene.wallGradient?.bottom || '#2c1b0e');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, 1280, 720);

    // Window light rectangle with sun glow (left side)
    const win = scene.window || { x: 100, y: 80, w: 300, h: 200 };
    ctx.fillStyle = win.lightColor || 'rgba(255,224,130,0.6)';
    ctx.fillRect(win.x, win.y, win.w, win.h);
    const glowGrad = ctx.createRadialGradient(
        win.x + win.w * 0.3,
        win.y + win.h * 0.5,
        20,
        win.x + win.w * 0.3,
        win.y + win.h * 0.5,
        120
    );
    glowGrad.addColorStop(0, 'rgba(255,200,100,0.5)');
    glowGrad.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(win.x - 60, win.y - 60, win.w + 120, win.h + 120);
    // Sun + window frame mullions so the light reads as a window
    ctx.fillStyle = '#FFD76A';
    ctx.beginPath();
    ctx.arc(win.x + 90, win.y + 70, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5A3416';
    ctx.fillRect(win.x + win.w / 2 - 4, win.y, 8, win.h);
    ctx.fillRect(win.x, win.y + win.h / 2 - 4, win.w, 8);

    // Shelves with parcels (seeded, deterministic)
    const shelfYs = scene.shelves || [120, 300, 480];
    for (const shelfY of shelfYs) {
        ctx.fillStyle = '#8b5a2b';
        ctx.fillRect(200, shelfY, 880, 20);
    }
    for (const parcel of scene.parcels || []) {
        ctx.fillStyle = parcel.color || '#c49f63';
        ctx.fillRect(parcel.x, parcel.y, parcel.w, parcel.h);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(parcel.x, parcel.y, parcel.w, parcel.h);
        // Tape cross so parcels read as parcels, not plain squares
        ctx.strokeStyle = 'rgba(90,52,22,0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(parcel.x, parcel.y);
        ctx.lineTo(parcel.x + parcel.w, parcel.y + parcel.h);
        ctx.moveTo(parcel.x + parcel.w, parcel.y);
        ctx.lineTo(parcel.x, parcel.y + parcel.h);
        ctx.stroke();
    }

    // Mid layer - desk
    const desk = scene.desk || { x: 500, y: 300, w: 280, h: 120 };
    ctx.fillStyle = '#4b2e1f';
    ctx.fillRect(desk.x, desk.y, desk.w, desk.h);
    ctx.fillStyle = '#3a1f12';
    ctx.fillRect(desk.x, desk.y, desk.w, 12);
    // Drawer front panel (its own hotspot)
    const drawer = scene.drawer || { x: 560, y: 480, w: 220, h: 100 };
    ctx.fillStyle = '#5A3416';
    ctx.fillRect(drawer.x, drawer.y, drawer.w, drawer.h);
    ctx.strokeStyle = '#2B1A0E';
    ctx.lineWidth = 3;
    ctx.strokeRect(drawer.x, drawer.y, drawer.w, drawer.h);
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(drawer.x + drawer.w / 2, drawer.y + drawer.h / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    // Desk props: a stack of letters + an inkwell on the desk top
    ctx.fillStyle = '#FFF7E6';
    ctx.fillRect(452, 428, 74, 8);
    ctx.fillStyle = '#EADBC8';
    ctx.fillRect(458, 418, 64, 8);
    ctx.fillStyle = '#FFF7E6';
    ctx.fillRect(455, 408, 70, 8);
    ctx.fillStyle = '#1F130B';
    ctx.fillRect(560, 418, 18, 22);
    ctx.fillRect(564, 410, 10, 8);

    // Mailbox
    const mailbox = scene.mailbox || { x: 820, y: 350, w: 80, h: 100 };
    ctx.fillStyle = '#5c3d2e';
    ctx.fillRect(mailbox.x, mailbox.y, mailbox.w, mailbox.h);
    ctx.fillStyle = '#4a2c1f';
    ctx.fillRect(mailbox.x + 10, mailbox.y + 10, mailbox.w - 20, mailbox.h - 20);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(mailbox.x + mailbox.w / 2 - 4, mailbox.y + 14, 8, 26);

    // Wall clock
    const clock = scene.clock || { x: 1100, y: 120, r: 60 };
    ctx.beginPath();
    ctx.arc(clock.x, clock.y, clock.r, 0, Math.PI * 2);
    ctx.fillStyle = '#f0e6d2';
    ctx.fill();
    ctx.strokeStyle = '#7b5e3b';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Clock hands at 11:58 (fixed, deterministic)
    const angleHour = ((11 % 12) + 58 / 60) * (Math.PI / 6);
    const angleMin = 58 * (Math.PI / 30);
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(clock.x, clock.y);
    ctx.lineTo(
        clock.x + Math.cos(angleHour - Math.PI / 2) * 30,
        clock.y + Math.sin(angleHour - Math.PI / 2) * 30
    );
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(clock.x, clock.y);
    ctx.lineTo(
        clock.x + Math.cos(angleMin - Math.PI / 2) * 45,
        clock.y + Math.sin(angleMin - Math.PI / 2) * 45
    );
    ctx.stroke();

    // Front layer - floor boards (bottom strip only)
    const floor = scene.floor || { y: 620, height: 100 };
    const boardCount = 12;
    const boardW = 1280 / boardCount;
    for (let i = 0; i < boardCount; i++) {
        ctx.fillStyle = i % 2 ? '#7d5a4a' : '#8c6b5a';
        ctx.fillRect(i * boardW, floor.y, boardW, floor.height);
    }
    ctx.restore();
}

export function drawCharacter(ctx, postman, cat, time) {
    ctx.save();
    // Ghost Pak Pos behind desk center: sheet ghost with wavy hem + postman cap
    const ghost = {
        x: postman.x || 640,
        y: postman.y || 360,
        w: 120,
        h: 190,
        bob: postman.bob || 0
    };
    const bobOffset = Math.sin(time / 500) * 5 + ghost.bob;
    const gx = ghost.x;
    const top = ghost.y - ghost.h / 2 + bobOffset;
    const bottom = ghost.y + ghost.h / 2 + bobOffset;
    const half = ghost.w / 2;
    // Cyan glow so the ghost separates from the warm wall
    const glow = ctx.createRadialGradient(gx, ghost.y + bobOffset, 10, gx, ghost.y + bobOffset, 130);
    glow.addColorStop(0, 'rgba(34,211,238,0.35)');
    glow.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(gx - 130, ghost.y - 130 + bobOffset, 260, 260);
    // Sheet body: rounded top, straight sides, wavy hem
    ctx.globalAlpha = 0.85;
    const grad = ctx.createLinearGradient(gx, top, gx, bottom);
    grad.addColorStop(0, 'rgba(220,255,255,0.95)');
    grad.addColorStop(1, 'rgba(160,225,235,0.75)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(gx - half, bottom - 18);
    ctx.lineTo(gx - half, top + half);
    ctx.arc(gx, top + half, half, Math.PI, 0);
    ctx.lineTo(gx + half, bottom - 18);
    ctx.quadraticCurveTo(gx + half * 0.66, bottom + 8, gx + half * 0.33, bottom - 18);
    ctx.quadraticCurveTo(gx, bottom + 8, gx - half * 0.33, bottom - 18);
    ctx.quadraticCurveTo(gx - half * 0.66, bottom + 8, gx - half, bottom - 18);
    ctx.closePath();
    ctx.fill();
    // Postman cap (dark navy, brim forward)
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1E3A5F';
    ctx.beginPath();
    ctx.arc(gx, top + 22, half - 6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(gx - half, top + 18, ghost.w, 10);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(gx - 8, top + 18, 16, 10);
    // Eyes
    const eyeY = ghost.y - 40 + bobOffset;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(gx - 28, eyeY, 12, 0, Math.PI * 2);
    ctx.arc(gx + 28, eyeY, 12, 0, Math.PI * 2);
    ctx.fill();
    // Smile
    ctx.beginPath();
    ctx.arc(gx, ghost.y + 10 + bobOffset, 28, 0, Math.PI);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Black cat sitting ON the desk (right end)
    const catPos = {
        x: cat.x || 800,
        y: cat.y || 460,
        w: 80,
        h: 80,
        tailPhase: cat.tailPhase || 0
    };
    const tailOffset = Math.sin(time / 300 + catPos.tailPhase) * 5;
    // Ears
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.moveTo(catPos.x + 8, catPos.y - catPos.h / 2);
    ctx.lineTo(catPos.x + 18, catPos.y - catPos.h / 2 - 22);
    ctx.lineTo(catPos.x + 28, catPos.y - catPos.h / 2);
    ctx.closePath();
    ctx.moveTo(catPos.x + catPos.w - 28, catPos.y - catPos.h / 2);
    ctx.lineTo(catPos.x + catPos.w - 18, catPos.y - catPos.h / 2 - 22);
    ctx.lineTo(catPos.x + catPos.w - 8, catPos.y - catPos.h / 2);
    ctx.closePath();
    ctx.fill();
    // Body
    ctx.fillRect(catPos.x, catPos.y - catPos.h / 2, catPos.w, catPos.h);
    // Eyes (two cyan dots, visible on black)
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath();
    ctx.arc(catPos.x + 26, catPos.y - 14, 4, 0, Math.PI * 2);
    ctx.arc(catPos.x + 54, catPos.y - 14, 4, 0, Math.PI * 2);
    ctx.fill();
    // Tail (simple line)
    ctx.beginPath();
    ctx.moveTo(catPos.x + catPos.w, catPos.y);
    ctx.lineTo(catPos.x + catPos.w + 30 + tailOffset, catPos.y - 20);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.restore();
}

export function drawHotspots(ctx, hotspots, hoverId) {
    ctx.save();
    for (const h of hotspots) {
        const isHover = h.id === hoverId;
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 3;
        ctx.strokeStyle = isHover ? '#22D3EE' : '#FBBF24';
        ctx.beginPath();
        ctx.rect(h.x, h.y, h.w, h.h);
        ctx.stroke();

        // Marker dot (fixed alpha: deterministic screenshots)
        ctx.fillStyle = isHover ? 'rgba(34,211,238,0.9)' : 'rgba(251,191,36,0.9)';
        ctx.beginPath();
        ctx.arc(h.x + h.w / 2, h.y - 12, 6, 0, Math.PI * 2);
        ctx.fill();

        // Label pill (font set BEFORE measuring, or the pill is too narrow)
        ctx.font = CONFIG.fonts.label;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        const pillW = ctx.measureText(h.label).width + 40;
        const pillH = 30;
        const pillX = h.x + h.w / 2 - pillW / 2;
        const pillY = Math.max(70, h.y - 40);
        ctx.fillStyle = '#1F130B';
        ctx.fillRect(pillX, pillY, pillW, pillH);
        ctx.fillStyle = '#FFF7E6';
        ctx.fillText(h.label, h.x + h.w / 2, pillY + pillH / 2);
    }
    ctx.restore();
}

export function drawDialogue(ctx, line, speaker) {
    ctx.save();
    const box = { x: 120, y: 590, w: 1160, h: 110 };
    ctx.fillStyle = '#fff8dc';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    // Speaker name
    ctx.fillStyle = '#0891B2';
    ctx.font = CONFIG.fonts.label;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(speaker || 'PAK POS', box.x + 20, box.y + 10);

    // Dialogue text wrap (max 2 lines)
    ctx.fillStyle = '#222';
    ctx.font = CONFIG.fonts.dialogue;
    const maxWidth = box.w - 40;
    const words = line.split(' ');
    let line1 = '';
    let line2 = '';
    for (const w of words) {
        const test = line1 ? line1 + ' ' + w : w;
        if (ctx.measureText(test).width < maxWidth) {
            line1 = test;
        } else {
            line2 = line2 ? line2 + ' ' + w : w;
        }
    }
    ctx.fillText(line1, box.x + 20, box.y + 50);
    if (line2) ctx.fillText(line2, box.x + 20, box.y + 80);
    ctx.restore();
}

export function drawInventory(ctx, inventory) {
    ctx.save();
    const strip = { x: 10, y: 8, w: 1280 - 20, h: 56 };
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(strip.x, strip.y, strip.w, strip.h);
    ctx.fillStyle = '#fff';
    ctx.font = CONFIG.fonts.label;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('TAS:', strip.x + 20, strip.y + strip.h / 2);

    const slotW = 200, slotH = 44, gap = 10;
    const startX = strip.x + 100;
    inventory.forEach((item, i) => {
        const sx = startX + i * (slotW + gap);
        const sy = strip.y + (strip.h - slotH) / 2;
        if (item) {
            ctx.fillStyle = '#8b5a2b';
            ctx.fillRect(sx, sy, slotW, slotH);
            ctx.fillStyle = '#fff';
            ctx.font = '28px Georgia, serif';
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'center';
            ctx.fillText(item.name, sx + slotW / 2, sy + slotH / 2);
        } else {
            ctx.strokeStyle = '#fff';
            ctx.setLineDash([4, 4]);
            ctx.strokeRect(sx, sy, slotW, slotH);
            ctx.setLineDash([]);
            ctx.fillStyle = '#fff';
            ctx.font = '28px Georgia, serif';
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'center';
            ctx.fillText('—', sx + slotW / 2, sy + slotH / 2);
        }
    });
    ctx.restore();
}

export function drawTitle(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#ffd700';
    ctx.font = CONFIG.fonts.title;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KANTOR POS HANTU', 640, 260);
    ctx.fillStyle = '#fff';
    ctx.font = CONFIG.fonts.dialogue;
    ctx.fillText('Surat Terakhir', 640, 320);
    ctx.font = CONFIG.fonts.hint;
    ctx.fillText('Klik untuk mulai — klik hotspot untuk berinteraksi', 640, 380);
    ctx.restore();
}

export function drawWin(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SURAT TERAKHIR DITEMUKAN!', 640, 260);
    ctx.fillStyle = '#fff';
    ctx.font = CONFIG.fonts.dialogue;
    ctx.fillText('Pak Pos akhirnya bisa beristirahat. TAMAT.', 640, 320);
    ctx.font = CONFIG.fonts.hint;
    ctx.fillText('Tekan R untuk bermain lagi', 640, 380);
    ctx.restore();
}

export function drawCursor(ctx, x, y, mode) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 3;
    if (mode === 'look') {
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -4, 4, 0, Math.PI * 2);
        ctx.stroke();
    } else if (mode === 'use') {
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6, 6);
        ctx.lineTo(6, -6);
        ctx.moveTo(6, 6);
        ctx.lineTo(-6, -6);
        ctx.stroke();
    } else if (mode === 'walk') {
        ctx.beginPath();
        ctx.moveTo(-8, -8);
        ctx.lineTo(8, 0);
        ctx.lineTo(-8, 8);
        ctx.closePath();
        ctx.stroke();
    } else {
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#FBBF24';
        ctx.fill();
    }
    ctx.restore();
}

export function drawHint(ctx, text) {
    ctx.save();
    const barH = 40;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 720 - barH, 1280, barH);
    ctx.fillStyle = '#fff';
    ctx.font = CONFIG.fonts.hint;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 640, 720 - barH / 2);
    ctx.restore();
}
