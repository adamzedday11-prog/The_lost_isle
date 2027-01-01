import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import fs from 'fs';
import { generateAllWorldNodes } from './src/game/worldData.ts';
import type { ChatMessage, Direction, RemotePlayer, WorldNode, ZoneId } from './src/game/types.ts';

let firebaseApiKey = '';
try {
  const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (parsed && typeof parsed.apiKey === 'string') {
      firebaseApiKey = parsed.apiKey;
    }
  }
} catch {
  // leave empty if config missing
}

async function verifyFirebaseIdToken(
  idToken: unknown
): Promise<{ uid: string; name: string; emailVerified: boolean } | null> {
  if (typeof idToken !== 'string' || idToken.length < 20 || !firebaseApiKey) return null;
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; displayName?: string; email?: string; emailVerified?: boolean }>;
    };
    const u = data.users?.[0];
    if (!u?.localId || !u.emailVerified) return null;
    return {
      uid: u.localId,
      name: (u.displayName || u.email?.split('@')[0] || 'Avonturier').slice(0, 18),
      emailVerified: true,
    };
  } catch {
    return null;
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

interface RoomState {
  id: string;
  nodes: Map<string, WorldNode>;
  players: Map<string, { ws: WebSocket; data: RemotePlayer }>;
  chat: ChatMessage[];
  lastEmptyAt: number;
}

const rooms = new Map<string, RoomState>();

function sanitizeRoom(raw: unknown): string {
  if (typeof raw !== 'string') return 'wereld-1';
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  return cleaned || 'wereld-1';
}

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Avonturier';
  const cleaned = raw.trim().slice(0, 18);
  return cleaned || 'Avonturier';
}

function sanitizeColor(raw: unknown): string {
  if (typeof raw === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw)) return raw;
  return '#0284c7';
}

function sanitizeZone(raw: unknown): ZoneId {
  if (typeof raw === 'string' && /^(island|cave)_(1[0-2]|[1-9])$/.test(raw)) {
    return raw;
  }
  return 'island_1';
}

function sanitizeDir(raw: unknown): Direction {
  if (raw === 'up' || raw === 'down' || raw === 'left' || raw === 'right') return raw;
  return 'down';
}

const ALLOWED_SKIN_IDS = new Set([
  'classic',
  'pirate',
  'knight',
  'ninja',
  'royal',
  'arctic',
  'volcano',
  'emerald_legend',
]);

function sanitizeSkin(raw: unknown): string {
  if (typeof raw === 'string' && ALLOWED_SKIN_IDS.has(raw)) return raw;
  return 'classic';
}

function getOrCreateRoom(roomId: string): RoomState {
  let room = rooms.get(roomId);
  if (!room) {
    const nodeList = generateAllWorldNodes();
    const nodeMap = new Map<string, WorldNode>();
    for (const n of nodeList) nodeMap.set(n.id, n);
    room = {
      id: roomId,
      nodes: nodeMap,
      players: new Map(),
      chat: [],
      lastEmptyAt: 0,
    };
    rooms.set(roomId, room);
  }
  return room;
}

function broadcast(room: RoomState, payload: unknown, exceptPlayerId?: string) {
  const msg = JSON.stringify(payload);
  for (const [pid, entry] of room.players) {
    if (exceptPlayerId && pid === exceptPlayerId) continue;
    if (entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.send(msg);
    }
  }
}

setInterval(() => {
  const now = Date.now();
  for (const [roomId, room] of rooms) {
    const respawned: string[] = [];
    for (const node of room.nodes.values()) {
      if (node.kind === 'chest' || node.kind === 'grand_chest') continue;
      if (node.depletedUntil > 0 && now >= node.depletedUntil) {
        node.depletedUntil = 0;
        node.hp = node.maxHp;
        respawned.push(node.id);
      }
    }
    if (respawned.length > 0 && room.players.size > 0) {
      broadcast(room, { type: 'nodes:respawn', nodeIds: respawned });
    }
    if (room.players.size === 0) {
      if (room.lastEmptyAt === 0) room.lastEmptyAt = now;
      else if (now - room.lastEmptyAt > 10 * 60 * 1000 && roomId !== 'wereld-1') {
        rooms.delete(roomId);
      }
    } else {
      room.lastEmptyAt = 0;
    }
  }
}, 1000);

async function start() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/rooms', (_req, res) => {
    const list: Array<{ id: string; count: number }> = [];
    for (const [id, room] of rooms) {
      if (room.players.size > 0 || id === 'wereld-1') {
        list.push({ id, count: room.players.size });
      }
    }
    list.sort((a, b) => b.count - a.count);
    res.json({ rooms: list.slice(0, 12) });
  });

  app.get('/robots.txt', (req, res) => {
    const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const today = new Date().toISOString().slice(0, 10);
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        `  <url>\n` +
        `    <loc>${origin}/</loc>\n` +
        `    <lastmod>${today}</lastmod>\n` +
        `    <changefreq>weekly</changefreq>\n` +
        `    <priority>1.0</priority>\n` +
        `  </url>\n` +
        `</urlset>\n`
    );
  });

  const server = http.createServer(app);

  if (!isProd) {
    // Vite 8 injects /@vite/client which still attempts a WebSocket connection
    // to port 24678 in middleware mode even with hmr: false, causing iframe errors.
    // Serve a minimal compatible shim that keeps CSS injection working without HMR sockets.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  }
  style.textContent = content;
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (!url || !url.startsWith('.')) return url;
  return url + (url.includes('?') ? '&' : '?') + queryToInject;
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const wss = new WebSocketServer({ noServer: true });
  server.on('upgrade', (req, socket, head) => {
    const pathname = (req.url || '').split('?')[0];
    if (pathname === '/ws') {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    }
  });

  wss.on('connection', (ws) => {
    let currentRoom: RoomState | null = null;
    const playerId = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

    const leaveCurrentRoom = () => {
      if (!currentRoom) return;
      currentRoom.players.delete(playerId);
      broadcast(currentRoom, { type: 'player:leave', id: playerId });
      currentRoom = null;
    };

    ws.on('message', async (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }

      const type = msg.type;

      if (type === 'join') {
        const authUser = await verifyFirebaseIdToken(msg.authToken);
        if (!authUser) {
          ws.send(JSON.stringify({ type: 'auth:error', message: 'Log eerst in met een bevestigd account.' }));
          ws.close(4001, 'Unauthorized');
          return;
        }
        leaveCurrentRoom();
        const roomId = sanitizeRoom(msg.room);
        const room = getOrCreateRoom(roomId);
        currentRoom = room;

        const player: RemotePlayer = {
          id: playerId,
          name: sanitizeName(msg.name || authUser.name),
          color: sanitizeColor(msg.color),
          zone: sanitizeZone(msg.zone),
          x: typeof msg.x === 'number' && Number.isFinite(msg.x) ? msg.x : 1760,
          y: typeof msg.y === 'number' && Number.isFinite(msg.y) ? msg.y : 1455,
          vx: 0,
          vy: 0,
          dir: sanitizeDir(msg.dir),
          walking: false,
          mining: false,
          sailing: Boolean(msg.sailing),
          pickaxeTier: Math.max(-1, Math.min(6, Number(msg.pickaxeTier ?? -1))),
          level: Math.max(1, Number(msg.level) || 1),
          hatCrown: Boolean(msg.hatCrown),
          skinId: sanitizeSkin(msg.skinId),
          updatedAt: Date.now(),
        };

        room.players.set(playerId, { ws, data: player });

        const nodeDeltas: Array<{ id: string; hp: number; depletedUntil: number }> = [];
        const now = Date.now();
        for (const n of room.nodes.values()) {
          if (n.kind === 'chest' || n.kind === 'grand_chest') continue;
          if (n.depletedUntil > now || n.hp < n.maxHp) {
            nodeDeltas.push({ id: n.id, hp: n.hp, depletedUntil: n.depletedUntil });
          }
        }

        const otherPlayers: RemotePlayer[] = [];
        for (const [pid, entry] of room.players) {
          if (pid !== playerId) otherPlayers.push(entry.data);
        }

        ws.send(
          JSON.stringify({
            type: 'init',
            playerId,
            room: roomId,
            players: otherPlayers,
            nodeDeltas,
            chat: room.chat.slice(-25),
          })
        );

        broadcast(room, { type: 'player:join', player }, playerId);
        return;
      }

      if (!currentRoom) return;
      const entry = currentRoom.players.get(playerId);
      if (!entry) return;

      if (type === 'move') {
        const p = entry.data;
        if (typeof msg.x === 'number' && Number.isFinite(msg.x)) p.x = msg.x;
        if (typeof msg.y === 'number' && Number.isFinite(msg.y)) p.y = msg.y;
        if (typeof msg.vx === 'number' && Number.isFinite(msg.vx)) p.vx = msg.vx;
        if (typeof msg.vy === 'number' && Number.isFinite(msg.vy)) p.vy = msg.vy;
        p.zone = sanitizeZone(msg.zone);
        p.dir = sanitizeDir(msg.dir);
        p.walking = Boolean(msg.walking);
        p.mining = Boolean(msg.mining);
        p.sailing = Boolean(msg.sailing);
        p.pickaxeTier = Math.max(-1, Math.min(6, Number(msg.pickaxeTier ?? -1)));
        p.level = Math.max(1, Number(msg.level) || 1);
        p.hatCrown = Boolean(msg.hatCrown);
        if (typeof msg.skinId === 'string') p.skinId = sanitizeSkin(msg.skinId);
        if (typeof msg.name === 'string') p.name = sanitizeName(msg.name);
        if (typeof msg.color === 'string') p.color = sanitizeColor(msg.color);
        p.updatedAt = Date.now();

        broadcast(currentRoom, { type: 'player:update', player: p }, playerId);
        return;
      }

      if (type === 'mine') {
        const nodeId = typeof msg.nodeId === 'string' ? msg.nodeId : '';
        const dmg = Math.max(0.5, Math.min(50, Number(msg.damage) || 1));
        const node = currentRoom.nodes.get(nodeId);
        if (!node || node.kind === 'chest' || node.kind === 'grand_chest') return;
        const now = Date.now();
        if (node.depletedUntil > now) return;

        node.hp = Math.max(0, node.hp - dmg);
        const broke = node.hp <= 0;
        if (broke) node.depletedUntil = now + node.respawnMs;
        broadcast(currentRoom, {
          type: 'node:update',
          nodeId: node.id,
          hp: node.hp,
          depletedUntil: node.depletedUntil,
          by: playerId,
          broke,
        });
        return;
      }

      if (type === 'chat') {
        const text = typeof msg.text === 'string' ? msg.text.trim().slice(0, 110) : '';
        if (!text) return;
        const p = entry.data;
        const now = Date.now();
        const chatMsg: ChatMessage = {
          id: `c_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          playerId,
          name: p.name,
          color: p.color,
          text,
          ts: now,
        };
        p.lastMessage = text;
        p.lastMessageAt = now;
        currentRoom.chat.push(chatMsg);
        if (currentRoom.chat.length > 50) currentRoom.chat.shift();
        broadcast(currentRoom, { type: 'chat', message: chatMsg });
        return;
      }
    });

    ws.on('close', leaveCurrentRoom);
    ws.on('error', leaveCurrentRoom);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`The Lost Isle server draait op poort ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Fout bij starten van server:', err);
  process.exit(1);
});
