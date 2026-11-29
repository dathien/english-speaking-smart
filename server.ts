import express from 'express';
import http from 'http';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface RoomPeer {
  id: string;
  ws: WebSocket;
  deviceName: string;
  approved: boolean;
  joinedAt: number;
}

interface ClassroomRoom {
  code: string;
  hostToken: string;
  hostWs: WebSocket;
  createdAt: number;
  expiresAt: number;
  seq: number;
  stateSnapshot: Record<string, unknown>;
  processedEventIds: Set<string>;
  peers: Map<string, RoomPeer>;
}

const rooms = new Map<string, ClassroomRoom>();
const failedJoinAttempts = new Map<string, { count: number; resetAt: number }>();

const ROOM_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_JOIN_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes

function generateRoomCode(): string {
  for (let i = 0; i < 10; i++) {
    const code = String(crypto.randomInt(100000, 999999));
    if (!rooms.has(code)) return code;
  }
  return String(crypto.randomInt(100000, 999999));
}

function safeSend(ws: WebSocket | undefined, payload: unknown): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function getIceServers() {
  const servers: Array<Record<string, unknown>> = [
    { urls: 'stun:stun.l.google.com:19302' },
  ];
  if (process.env.TURN_URL && process.env.TURN_URL.trim()) {
    servers.push({
      urls: process.env.TURN_URL.trim(),
      username: process.env.TURN_USERNAME?.trim() || undefined,
      credential: process.env.TURN_CREDENTIAL?.trim() || undefined,
    });
  }
  return servers;
}

// Periodic cleanup of expired rooms and rate limits
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now > room.expiresAt || room.hostWs.readyState === WebSocket.CLOSED) {
      for (const peer of room.peers.values()) {
        safeSend(peer.ws, { type: 'room:closed', reason: 'Phiên trình chiếu đã hết hạn hoặc kết thúc.' });
        peer.ws.close();
      }
      rooms.delete(code);
    }
  }
  for (const [ip, record] of failedJoinAttempts.entries()) {
    if (now > record.resetAt) failedJoinAttempts.delete(ip);
  }
}, 60_000);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      activeRooms: rooms.size,
      timestamp: Date.now(),
    });
  });

  app.get('/api/signaling-info', (req, res) => {
    const protocol = req.headers['x-forwarded-proto'] === 'https' || req.secure ? 'wss' : 'ws';
    const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
    res.json({
      wsPath: '/ws/signaling',
      suggestedWsUrl: `${protocol}://${host}/ws/signaling`,
      iceServers: getIceServers(),
      roomTtlMinutes: ROOM_TTL_MS / 60_000,
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 2 * 1024 * 1024, // 2MB max per chunked frame
  });

  server.on('upgrade', (req, socket, head) => {
    const pathname = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname;
    if (pathname === '/ws/signaling') {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    }
  });

  wss.on('connection', (ws, req) => {
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    let attachedRoomCode: string | null = null;
    let role: 'host' | 'peer' | null = null;
    let peerId: string | null = null;

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        safeSend(ws, { type: 'error', message: 'Dữ liệu kết nối không hợp lệ.' });
        return;
      }

      const type = typeof msg.type === 'string' ? msg.type : '';

      // 1. Host creates a Smart Classroom presentation session
      if (type === 'host:create-room') {
        const code = generateRoomCode();
        const hostToken = crypto.randomBytes(24).toString('hex');
        const initialSnapshot =
          msg.snapshot && typeof msg.snapshot === 'object'
            ? (msg.snapshot as Record<string, unknown>)
            : {};

        const room: ClassroomRoom = {
          code,
          hostToken,
          hostWs: ws,
          createdAt: Date.now(),
          expiresAt: Date.now() + ROOM_TTL_MS,
          seq: 1,
          stateSnapshot: initialSnapshot,
          processedEventIds: new Set<string>(),
          peers: new Map(),
        };

        rooms.set(code, room);
        attachedRoomCode = code;
        role = 'host';

        safeSend(ws, {
          type: 'host:room-created',
          roomCode: code,
          hostToken,
          expiresAt: room.expiresAt,
          iceServers: getIceServers(),
        });
        return;
      }

      // 2. Host reconnects to an existing room with valid token
      if (type === 'host:rejoin-room') {
        const code = String(msg.roomCode || '').trim();
        const token = String(msg.hostToken || '');
        const room = rooms.get(code);
        if (!room || room.hostToken !== token) {
          safeSend(ws, { type: 'error', message: 'Phiên trình chiếu không tồn tại hoặc mã xác thực không khớp.' });
          return;
        }
        room.hostWs = ws;
        attachedRoomCode = code;
        role = 'host';
        safeSend(ws, {
          type: 'host:rejoined',
          roomCode: code,
          seq: room.seq,
          snapshot: room.stateSnapshot,
          peers: Array.from(room.peers.values()).map((p) => ({
            id: p.id,
            deviceName: p.deviceName,
            approved: p.approved,
          })),
        });
        return;
      }

      // 3. Phone remote requests to join a room
      if (type === 'peer:join-room') {
        const now = Date.now();
        const attempt = failedJoinAttempts.get(clientIp);
        if (attempt && attempt.count >= MAX_JOIN_ATTEMPTS && now < attempt.resetAt) {
          safeSend(ws, {
            type: 'error',
            message: 'Bạn đã nhập sai mã phòng quá nhiều lần. Vui lòng thử lại sau 5 phút.',
          });
          return;
        }

        const code = String(msg.roomCode || '').trim();
        const deviceName = String(msg.deviceName || 'Điện thoại giáo viên').slice(0, 60);
        const room = rooms.get(code);

        if (!room || now > room.expiresAt) {
          const nextCount = (attempt && now < attempt.resetAt ? attempt.count : 0) + 1;
          failedJoinAttempts.set(clientIp, { count: nextCount, resetAt: now + LOCKOUT_MS });
          safeSend(ws, {
            type: 'error',
            message: 'Mã phòng không đúng hoặc phiên đã hết hạn.',
          });
          return;
        }

        const newPeerId = crypto.randomBytes(8).toString('hex');
        const peer: RoomPeer = {
          id: newPeerId,
          ws,
          deviceName,
          approved: false,
          joinedAt: now,
        };

        room.peers.set(newPeerId, peer);
        attachedRoomCode = code;
        role = 'peer';
        peerId = newPeerId;

        safeSend(ws, {
          type: 'peer:waiting-approval',
          peerId: newPeerId,
          roomCode: code,
        });

        safeSend(room.hostWs, {
          type: 'host:peer-request',
          peerId: newPeerId,
          deviceName,
          joinedAt: now,
        });
        return;
      }

      // Require attached room for all subsequent operations
      if (!attachedRoomCode) {
        safeSend(ws, { type: 'error', message: 'Chưa kết nối vào phiên lớp học.' });
        return;
      }

      const room = rooms.get(attachedRoomCode);
      if (!room) {
        safeSend(ws, { type: 'room:closed', reason: 'Phiên lớp học đã kết thúc.' });
        return;
      }

      // 4. Host approves / rejects / revokes a peer
      if (role === 'host' && type === 'host:approve-peer') {
        const targetId = String(msg.peerId || '');
        const peer = room.peers.get(targetId);
        if (!peer) return;
        peer.approved = true;
        safeSend(peer.ws, {
          type: 'peer:approved',
          roomCode: room.code,
          peerId: peer.id,
          seq: room.seq,
          snapshot: room.stateSnapshot,
          iceServers: getIceServers(),
        });
        safeSend(room.hostWs, {
          type: 'host:peer-updated',
          peerId: peer.id,
          deviceName: peer.deviceName,
          approved: true,
        });
        return;
      }

      if (role === 'host' && (type === 'host:reject-peer' || type === 'host:revoke-peer')) {
        const targetId = String(msg.peerId || '');
        const peer = room.peers.get(targetId);
        if (!peer) return;
        safeSend(peer.ws, {
          type: 'peer:revoked',
          reason: type === 'host:reject-peer' ? 'Giáo viên đã từ chối yêu cầu kết nối.' : 'Giáo viên đã ngắt kết nối thiết bị này.',
        });
        peer.ws.close();
        room.peers.delete(targetId);
        return;
      }

      if (role === 'host' && type === 'host:close-room') {
        for (const peer of room.peers.values()) {
          safeSend(peer.ws, { type: 'room:closed', reason: 'Giáo viên đã kết thúc phiên trình chiếu.' });
          peer.ws.close();
        }
        rooms.delete(room.code);
        return;
      }

      // Guard peer permissions strictly
      if (role === 'peer') {
        const peer = peerId ? room.peers.get(peerId) : undefined;
        if (!peer || !peer.approved) {
          safeSend(ws, { type: 'error', message: 'Thiết bị chưa được giáo viên xác nhận quyền điều khiển.' });
          return;
        }
      }

      // 5. WebRTC signaling relay (Offer / Answer / ICE)
      if (type === 'rtc:offer' || type === 'rtc:answer' || type === 'rtc:ice-candidate') {
        if (role === 'host') {
          const targetId = String(msg.targetPeerId || '');
          const peer = room.peers.get(targetId);
          if (peer && peer.approved) {
            safeSend(peer.ws, { ...msg, from: 'host' });
          }
        } else if (role === 'peer' && peerId) {
          safeSend(room.hostWs, { ...msg, fromPeerId: peerId });
        }
        return;
      }

      // 6. Bidirectional state synchronization with eventId deduplication, seq & ack
      if (type === 'sync:snapshot' && role === 'host') {
        if (msg.snapshot && typeof msg.snapshot === 'object') {
          room.seq += 1;
          room.stateSnapshot = msg.snapshot as Record<string, unknown>;
          for (const peer of room.peers.values()) {
            if (peer.approved) {
              safeSend(peer.ws, {
                type: 'sync:snapshot',
                seq: room.seq,
                snapshot: room.stateSnapshot,
              });
            }
          }
        }
        return;
      }

      if (type === 'sync:event') {
        const eventId = typeof msg.eventId === 'string' ? msg.eventId : '';
        if (eventId) {
          if (room.processedEventIds.has(eventId)) {
            safeSend(ws, { type: 'sync:ack', eventId, seq: room.seq, duplicate: true });
            return;
          }
          room.processedEventIds.add(eventId);
          if (room.processedEventIds.size > 1500) {
            const first = room.processedEventIds.values().next().value;
            if (first) room.processedEventIds.delete(first);
          }
        }

        room.seq += 1;
        const envelope = {
          type: 'sync:event',
          eventId,
          seq: room.seq,
          action: msg.action,
          payload: msg.payload,
          fromRole: role,
          fromPeerId: peerId,
        };

        // Acknowledge sender immediately
        safeSend(ws, { type: 'sync:ack', eventId, seq: room.seq });

        // Broadcast to counterpart(s)
        if (role === 'peer') {
          safeSend(room.hostWs, envelope);
        } else if (role === 'host') {
          for (const peer of room.peers.values()) {
            if (peer.approved) {
              safeSend(peer.ws, envelope);
            }
          }
        }
        return;
      }

      // 7. Chunked student photo transfer relay (fallback when WebRTC DataChannel is unavailable)
      if (type === 'photo:chunk' && role === 'peer') {
        safeSend(room.hostWs, { ...msg, fromPeerId: peerId });
        return;
      }

      if (type === 'photo:ack' && role === 'host') {
        const targetId = String(msg.targetPeerId || '');
        const peer = room.peers.get(targetId);
        if (peer && peer.approved) {
          safeSend(peer.ws, msg);
        }
        return;
      }
    });

    ws.on('close', () => {
      if (!attachedRoomCode) return;
      const room = rooms.get(attachedRoomCode);
      if (!room) return;

      if (role === 'peer' && peerId) {
        room.peers.delete(peerId);
        safeSend(room.hostWs, { type: 'host:peer-disconnected', peerId });
      } else if (role === 'host' && room.hostWs === ws) {
        // Keep room alive briefly for host reconnection (2 minutes)
        for (const peer of room.peers.values()) {
          safeSend(peer.ws, { type: 'peer:host-disconnected' });
        }
      }
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server },
        ws: { server },
        watch: disableHmr ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/ws/')) {
        return next();
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`ENGLISH SPEAKING SMART server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
