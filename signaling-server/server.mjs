/**
 * Standalone Signaling Server for ENGLISH SPEAKING SMART
 * Optional separate service for static Vercel deployments or School LAN servers.
 * Works immediately with zero required environment variables (default STUN: stun:stun.l.google.com:19302).
 *
 * Optional environment variables (server-side only):
 *   PORT=8080
 *   ALLOWED_ORIGINS=https://english-speaking-smart.vercel.app
 *   TURN_URL=turn:your-turn.example.com:3478
 *   TURN_USERNAME=...
 *   TURN_CREDENTIAL=...
 *
 * Quick start:
 *   cd signaling-server && npm install && npm start
 */
import http from 'http';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';

const PORT = Number(process.env.PORT) || 8080;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const ROOM_TTL_MS = 2 * 60 * 60 * 1000;

const rooms = new Map();
const failedAttempts = new Map();

function getIceServers() {
  const servers = [{ urls: 'stun:stun.l.google.com:19302' }];
  if (process.env.TURN_URL && process.env.TURN_URL.trim()) {
    servers.push({
      urls: process.env.TURN_URL.trim(),
      username: process.env.TURN_USERNAME || undefined,
      credential: process.env.TURN_CREDENTIAL || undefined,
    });
  }
  return servers;
}

function safeSend(ws, data) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function generateRoomCode() {
  for (let i = 0; i < 10; i++) {
    const code = String(crypto.randomInt(100000, 999999));
    if (!rooms.has(code)) return code;
  }
  return String(crypto.randomInt(100000, 999999));
}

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
  for (const [ip, rec] of failedAttempts.entries()) {
    if (now > rec.resetAt) failedAttempts.delete(ip);
  }
}, 60_000);

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', activeRooms: rooms.size }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('ENGLISH SPEAKING SMART Signaling Server Ready');
});

const wss = new WebSocketServer({ server, path: '/ws/signaling', maxPayload: 2 * 1024 * 1024 });

wss.on('connection', (ws, req) => {
  const origin = req.headers.origin || '';
  if (ALLOWED_ORIGINS.length > 0 && !ALLOWED_ORIGINS.includes(origin)) {
    ws.close(1008, 'Origin not allowed');
    return;
  }

  const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
    .split(',')[0]
    .trim();
  let attachedCode = null;
  let role = null;
  let peerId = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(String(raw));
    } catch {
      return;
    }

    if (msg.type === 'host:create-room') {
      const code = generateRoomCode();
      const hostToken = crypto.randomBytes(24).toString('hex');
      const expiresAt = Date.now() + ROOM_TTL_MS;
      rooms.set(code, {
        code,
        hostToken,
        hostWs: ws,
        expiresAt,
        seq: 1,
        stateSnapshot: msg.snapshot || {},
        processedEventIds: new Set(),
        peers: new Map(),
      });
      attachedCode = code;
      role = 'host';
      safeSend(ws, {
        type: 'host:room-created',
        roomCode: code,
        hostToken,
        expiresAt,
        iceServers: getIceServers(),
      });
      return;
    }

    if (msg.type === 'host:rejoin-room') {
      const code = String(msg.roomCode || '').trim();
      const room = rooms.get(code);
      if (!room || room.hostToken !== String(msg.hostToken || '')) {
        safeSend(ws, { type: 'error', message: 'Phiên trình chiếu không tồn tại hoặc mã xác thực không khớp.' });
        return;
      }
      room.hostWs = ws;
      attachedCode = code;
      role = 'host';
      safeSend(ws, { type: 'host:rejoined', roomCode: code, seq: room.seq, snapshot: room.stateSnapshot });
      return;
    }

    if (msg.type === 'peer:join-room') {
      const now = Date.now();
      const rec = failedAttempts.get(clientIp);
      if (rec && rec.count >= 5 && now < rec.resetAt) {
        safeSend(ws, { type: 'error', message: 'Quá nhiều lần nhập sai mã phòng. Thử lại sau 5 phút.' });
        return;
      }
      const code = String(msg.roomCode || '').trim();
      const room = rooms.get(code);
      if (!room || now > room.expiresAt) {
        failedAttempts.set(clientIp, { count: (rec ? rec.count : 0) + 1, resetAt: now + 300_000 });
        safeSend(ws, { type: 'error', message: 'Mã phòng không đúng hoặc đã hết hạn.' });
        return;
      }
      const id = crypto.randomBytes(8).toString('hex');
      const deviceName = String(msg.deviceName || 'Điện thoại giáo viên').slice(0, 60);
      room.peers.set(id, { id, ws, deviceName, approved: false });
      attachedCode = code;
      role = 'peer';
      peerId = id;
      safeSend(ws, { type: 'peer:waiting-approval', peerId: id, roomCode: code });
      safeSend(room.hostWs, { type: 'host:peer-request', peerId: id, deviceName, joinedAt: now });
      return;
    }

    if (!attachedCode || !rooms.has(attachedCode)) return;
    const room = rooms.get(attachedCode);

    if (role === 'host' && msg.type === 'host:approve-peer') {
      const peer = room.peers.get(String(msg.peerId || ''));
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
      safeSend(room.hostWs, { type: 'host:peer-updated', peerId: peer.id, deviceName: peer.deviceName, approved: true });
      return;
    }

    if (role === 'host' && (msg.type === 'host:reject-peer' || msg.type === 'host:revoke-peer')) {
      const peer = room.peers.get(String(msg.peerId || ''));
      if (!peer) return;
      safeSend(peer.ws, { type: 'peer:revoked', reason: 'Kết nối đã bị thu hồi bởi giáo viên.' });
      peer.ws.close();
      room.peers.delete(peer.id);
      return;
    }

    if (role === 'host' && msg.type === 'host:close-room') {
      for (const peer of room.peers.values()) {
        safeSend(peer.ws, { type: 'room:closed', reason: 'Giáo viên đã kết thúc phiên trình chiếu.' });
        peer.ws.close();
      }
      rooms.delete(room.code);
      return;
    }

    if (role === 'peer') {
      const peer = room.peers.get(peerId);
      if (!peer || !peer.approved) return;
    }

    if (['rtc:offer', 'rtc:answer', 'rtc:ice-candidate'].includes(msg.type)) {
      if (role === 'host') {
        const peer = room.peers.get(String(msg.targetPeerId || ''));
        if (peer && peer.approved) safeSend(peer.ws, { ...msg, from: 'host' });
      } else {
        safeSend(room.hostWs, { ...msg, fromPeerId: peerId });
      }
      return;
    }

    if (msg.type === 'sync:snapshot' && role === 'host') {
      room.seq += 1;
      room.stateSnapshot = msg.snapshot || {};
      for (const p of room.peers.values()) {
        if (p.approved) safeSend(p.ws, { type: 'sync:snapshot', seq: room.seq, snapshot: room.stateSnapshot });
      }
      return;
    }

    if (msg.type === 'sync:event') {
      if (msg.eventId && room.processedEventIds.has(msg.eventId)) {
        safeSend(ws, { type: 'sync:ack', eventId: msg.eventId, seq: room.seq, duplicate: true });
        return;
      }
      if (msg.eventId) room.processedEventIds.add(msg.eventId);
      room.seq += 1;
      safeSend(ws, { type: 'sync:ack', eventId: msg.eventId, seq: room.seq });
      const env = {
        type: 'sync:event',
        eventId: msg.eventId,
        seq: room.seq,
        action: msg.action,
        payload: msg.payload,
        fromRole: role,
        fromPeerId: peerId,
      };
      if (role === 'peer') safeSend(room.hostWs, env);
      else for (const p of room.peers.values()) if (p.approved) safeSend(p.ws, env);
      return;
    }

    if (msg.type === 'photo:chunk' && role === 'peer') {
      safeSend(room.hostWs, { ...msg, fromPeerId: peerId });
      return;
    }

    if (msg.type === 'photo:ack' && role === 'host') {
      const peer = room.peers.get(String(msg.targetPeerId || ''));
      if (peer && peer.approved) safeSend(peer.ws, msg);
    }
  });

  ws.on('close', () => {
    if (!attachedCode || !rooms.has(attachedCode)) return;
    const room = rooms.get(attachedCode);
    if (role === 'peer' && peerId) {
      room.peers.delete(peerId);
      safeSend(room.hostWs, { type: 'host:peer-disconnected', peerId });
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`ENGLISH SPEAKING SMART Signaling Server running on port ${PORT}`);
});
