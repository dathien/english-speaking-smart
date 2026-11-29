import type { PresentationSyncState } from '../types';

export const DEFAULT_PUBLIC_STUN_SERVER = 'stun:stun.l.google.com:19302';
export const MAX_SDP_QR_LENGTH = 1800;

export function isWebRTCSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.RTCPeerConnection !== 'undefined';
}

export type RemoteConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'room-ready'
  | 'waiting-approval'
  | 'connected-ws'
  | 'connected-webrtc'
  | 'reconnecting'
  | 'signaling-unavailable'
  | 'error';

export interface ConnectedPeerInfo {
  id: string;
  deviceName: string;
  approved: boolean;
  joinedAt?: number;
}

export interface RemoteSyncEvent {
  eventId: string;
  seq?: number;
  action: string;
  payload?: Record<string, unknown>;
}

export interface PhotoTransferProgress {
  transferId: string;
  receivedChunks: number;
  totalChunks: number;
  percent: number;
}

export interface RemoteSyncCallbacks {
  onStatusChange?: (status: RemoteConnectionStatus, detail?: string) => void;
  onRoomCreated?: (info: { roomCode: string; hostToken: string; expiresAt: number }) => void;
  onPeerRequest?: (peer: ConnectedPeerInfo) => void;
  onPeerUpdated?: (peer: ConnectedPeerInfo) => void;
  onPeerDisconnected?: (peerId: string) => void;
  onSnapshot?: (snapshot: Partial<PresentationSyncState>, seq: number) => void;
  onSyncEvent?: (event: RemoteSyncEvent) => void;
  onPhotoProgress?: (progress: PhotoTransferProgress) => void;
  onPhotoReceived?: (payload: { dataUrl: string; studentName: string; hideName: boolean }) => void;
  onRemoteVideoStream?: (stream: MediaStream | null) => void;
  onError?: (message: string) => void;
}

export function getOptionalSignalingUrl(customUrl?: string): { url: string; source: 'custom' | 'env' | 'same-origin' } {
  if (customUrl && customUrl.trim()) {
    return { url: customUrl.trim(), source: 'custom' };
  }
  const envUrl = (import.meta.env.VITE_SIGNALING_URL as string | undefined)?.trim();
  if (envUrl) {
    return { url: envUrl, source: 'env' };
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return { url: `${protocol}//${window.location.host}/ws/signaling`, source: 'same-origin' };
}

function computeSimpleChecksum(data: string): number {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    hash = (hash * 31 + data.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Smart Classroom Remote Engine:
 * - Method 1: Automatic WebSocket Signaling + WebRTC DataChannel/MediaStream (if signaling service is available)
 * - Method 2: Manual WebRTC SDP Offer/Answer pairing (copy/paste or QR code when size fits)
 * - Method 3: School LAN / self-hosted signaling URL configured in Advanced Settings
 * - Method 4: Direct presentation & controls on the same device with zero external services
 * - Default STUN: stun:stun.l.google.com:19302 (TURN is strictly optional and server-provided only)
 */
export class ClassroomRemoteClient {
  private ws: WebSocket | null = null;
  private pc: RTCPeerConnection | null = null;
  private dataChannel: RTCDataChannel | null = null;
  private role: 'host' | 'peer' = 'host';
  private roomCode: string | null = null;
  private hostToken: string | null = null;
  private activePeerId: string | null = null;
  private iceServers: RTCIceServer[] = [{ urls: DEFAULT_PUBLIC_STUN_SERVER }];
  private callbacks: RemoteSyncCallbacks;
  private signalingUrl: string;
  private seenEvents = new Set<string>();
  private pendingAcks = new Map<string, RemoteSyncEvent>();
  private photoBuffers = new Map<
    string,
    { total: number; checksum: number; studentName: string; hideName: boolean; chunks: string[]; received: number }
  >();
  private reconnectTimer: number | null = null;
  private closedByUser = false;
  private hadSuccessfulWsOpen = false;

  constructor(callbacks: RemoteSyncCallbacks, customSignalingUrl?: string) {
    this.callbacks = callbacks;
    this.signalingUrl = getOptionalSignalingUrl(customSignalingUrl).url;
  }

  public getRoomCode() {
    return this.roomCode;
  }

  public updateSignalingUrl(url: string) {
    this.signalingUrl = getOptionalSignalingUrl(url).url;
  }

  private sendWs(obj: Record<string, unknown>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(obj));
    }
  }

  private openSocket(onOpenAction: () => void) {
    this.closedByUser = false;
    this.hadSuccessfulWsOpen = false;
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.close();
    }
    this.callbacks.onStatusChange?.('connecting', 'Đang kiểm tra kết nối máy chủ signaling...');

    try {
      const ws = new WebSocket(this.signalingUrl);
      this.ws = ws;

      const connectTimeout = window.setTimeout(() => {
        if (ws.readyState !== WebSocket.OPEN) {
          ws.close();
        }
      }, 4500);

      ws.onopen = () => {
        window.clearTimeout(connectTimeout);
        this.hadSuccessfulWsOpen = true;
        onOpenAction();
      };

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
          this.handleWsMessage(msg);
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        window.clearTimeout(connectTimeout);
      };

      ws.onclose = () => {
        window.clearTimeout(connectTimeout);
        if (this.closedByUser) return;
        if (!this.hadSuccessfulWsOpen) {
          // Signaling server is not deployed/reachable (e.g., static Vercel hosting).
          // Fall back gracefully to Method 2 (Manual WebRTC SDP Offer/Answer) or Method 4 (Same device).
          this.callbacks.onStatusChange?.(
            'signaling-unavailable',
            'Chưa có máy chủ signaling tự động. Bạn có thể ghép nối WebRTC thủ công (Offer/Answer) hoặc tiếp tục trình chiếu trực tiếp trên thiết bị này.'
          );
          return;
        }
        this.callbacks.onStatusChange?.('reconnecting', 'Mất kết nối tạm thời. Đang tự động kết nối lại...');
        this.scheduleReconnect();
      };
    } catch {
      this.callbacks.onStatusChange?.(
        'signaling-unavailable',
        'Không thể mở WebSocket signaling. Hãy dùng ghép nối WebRTC thủ công (Offer/Answer) hoặc kiểm tra URL trong Cấu hình nâng cao.'
      );
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
    this.reconnectTimer = window.setTimeout(() => {
      if (this.closedByUser) return;
      if (this.role === 'host' && this.roomCode && this.hostToken) {
        this.openSocket(() => {
          this.sendWs({ type: 'host:rejoin-room', roomCode: this.roomCode, hostToken: this.hostToken });
        });
      } else if (this.role === 'peer' && this.roomCode) {
        this.openSocket(() => {
          this.sendWs({ type: 'peer:join-room', roomCode: this.roomCode, deviceName: 'Điện thoại giáo viên (Kết nối lại)' });
        });
      }
    }, 3000);
  }

  // HOST: Create presentation room
  public startHostSession(initialSnapshot: Partial<PresentationSyncState>) {
    this.role = 'host';
    this.openSocket(() => {
      this.sendWs({ type: 'host:create-room', snapshot: initialSnapshot });
    });
  }

  // PEER (Phone): Join room by 6-digit code
  public joinAsRemote(roomCode: string, deviceName: string) {
    this.role = 'peer';
    this.roomCode = roomCode.trim();
    this.openSocket(() => {
      this.sendWs({ type: 'peer:join-room', roomCode: this.roomCode, deviceName });
    });
  }

  public approvePeer(peerId: string) {
    this.activePeerId = peerId;
    this.sendWs({ type: 'host:approve-peer', peerId });
    // Initiate WebRTC PeerConnection from host to approved peer
    void this.initPeerConnection(true, peerId);
  }

  public rejectPeer(peerId: string) {
    this.sendWs({ type: 'host:reject-peer', peerId });
  }

  public revokePeer(peerId: string) {
    this.sendWs({ type: 'host:revoke-peer', peerId });
    this.cleanupRtc();
  }

  public endSession() {
    this.closedByUser = true;
    if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
    if (this.role === 'host') {
      this.sendWs({ type: 'host:close-room' });
    }
    this.cleanupRtc();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.roomCode = null;
    this.hostToken = null;
    this.callbacks.onStatusChange?.('disconnected', 'Phiên kết nối đã kết thúc.');
  }

  // Send bidirectional control/drawing event (WebRTC DataChannel first, WebSocket fallback)
  public sendEvent(action: string, payload: Record<string, unknown> = {}): string {
    const eventId = `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const envelope: RemoteSyncEvent = { eventId, action, payload };
    this.pendingAcks.set(eventId, envelope);

    const serialized = JSON.stringify({ type: 'sync:event', ...envelope });
    if (this.dataChannel && this.dataChannel.readyState === 'open') {
      this.dataChannel.send(serialized);
    } else {
      this.sendWs({ type: 'sync:event', ...envelope });
    }
    return eventId;
  }

  public sendStateSnapshot(snapshot: Partial<PresentationSyncState>) {
    if (this.role !== 'host') return;
    if (this.dataChannel && this.dataChannel.readyState === 'open') {
      this.dataChannel.send(JSON.stringify({ type: 'sync:snapshot', seq: Date.now(), snapshot }));
    }
    this.sendWs({ type: 'sync:snapshot', snapshot });
  }

  // Send compressed student work photo in 24KB chunks with checksum integrity
  public async sendPhotoChunked(
    dataUrl: string,
    studentName: string,
    hideName: boolean,
    onProgress?: (percent: number) => void
  ): Promise<boolean> {
    const transferId = `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const chunkSize = 24_000;
    const totalChunks = Math.ceil(dataUrl.length / chunkSize);
    const checksum = computeSimpleChecksum(dataUrl);

    for (let i = 0; i < totalChunks; i++) {
      const chunk = dataUrl.slice(i * chunkSize, (i + 1) * chunkSize);
      const packet = {
        type: 'photo:chunk',
        transferId,
        index: i,
        totalChunks,
        checksum,
        studentName,
        hideName,
        data: chunk,
      };
      if (this.dataChannel && this.dataChannel.readyState === 'open') {
        this.dataChannel.send(JSON.stringify(packet));
      } else {
        this.sendWs(packet);
      }
      onProgress?.(Math.round(((i + 1) / totalChunks) * 100));
      // Yield slightly so UI stays smooth
      await new Promise((r) => window.setTimeout(r, 12));
    }
    return true;
  }

  // Attach Live Camera MediaStream over WebRTC
  public async startLiveVideoStream(stream: MediaStream) {
    if (!this.pc) {
      await this.initPeerConnection(false);
    }
    if (!this.pc) return;
    stream.getVideoTracks().forEach((track) => {
      this.pc?.addTrack(track, stream);
    });
    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    this.sendWs({ type: 'rtc:offer', sdp: offer });
  }

  public stopLiveVideoStream(stream: MediaStream | null) {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    if (this.pc) {
      this.pc.getSenders().forEach((sender) => {
        if (sender.track?.kind === 'video') {
          try {
            this.pc?.removeTrack(sender);
          } catch {
            // ignore
          }
        }
      });
    }
    this.sendEvent('live-camera:stopped', {});
  }

  // Manual SDP Offer/Answer Pairing Fallback (no signaling server required!)
  public async createManualOffer(): Promise<string> {
    this.role = 'host';
    await this.initPeerConnection(true);
    if (!this.pc) throw new Error('Không thể khởi tạo WebRTC.');
    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    await this.waitForIceGatheringComplete(this.pc);
    return btoa(JSON.stringify(this.pc.localDescription));
  }

  public async acceptManualOfferAndCreateAnswer(encodedOffer: string): Promise<string> {
    this.role = 'peer';
    await this.initPeerConnection(false);
    if (!this.pc) throw new Error('Không thể khởi tạo WebRTC.');
    const desc = JSON.parse(atob(encodedOffer.trim())) as RTCSessionDescriptionInit;
    await this.pc.setRemoteDescription(desc);
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    await this.waitForIceGatheringComplete(this.pc);
    return btoa(JSON.stringify(this.pc.localDescription));
  }

  public async acceptManualAnswer(encodedAnswer: string): Promise<void> {
    if (!this.pc) throw new Error('Chưa tạo Offer trước đó.');
    const desc = JSON.parse(atob(encodedAnswer.trim())) as RTCSessionDescriptionInit;
    await this.pc.setRemoteDescription(desc);
  }

  private waitForIceGatheringComplete(pc: RTCPeerConnection): Promise<void> {
    if (pc.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise((resolve) => {
      const timeout = window.setTimeout(resolve, 2500);
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') {
          window.clearTimeout(timeout);
          resolve();
        }
      };
    });
  }

  private async initPeerConnection(isInitiator: boolean, targetPeerId?: string) {
    this.cleanupRtc();
    if (!isWebRTCSupported()) {
      this.callbacks.onError?.('Trình duyệt hiện tại chưa hỗ trợ WebRTC RTCPeerConnection.');
      return;
    }
    const pc = new RTCPeerConnection({ iceServers: this.iceServers });
    this.pc = pc;

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        this.sendWs({
          type: 'rtc:ice-candidate',
          candidate: ev.candidate,
          targetPeerId: targetPeerId || this.activePeerId,
        });
      }
    };

    pc.ontrack = (ev) => {
      if (ev.streams[0]) {
        this.callbacks.onRemoteVideoStream?.(ev.streams[0]);
      }
    };

    pc.ondatachannel = (ev) => {
      this.setupDataChannel(ev.channel);
    };

    if (isInitiator) {
      const dc = pc.createDataChannel('classroom-remote', { ordered: true });
      this.setupDataChannel(dc);
      if (targetPeerId) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        this.sendWs({ type: 'rtc:offer', sdp: offer, targetPeerId });
      }
    }
  }

  private setupDataChannel(dc: RTCDataChannel) {
    this.dataChannel = dc;
    dc.onopen = () => {
      this.callbacks.onStatusChange?.('connected-webrtc', 'Đã kết nối trực tiếp WebRTC DataChannel.');
    };
    dc.onclose = () => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.callbacks.onStatusChange?.('connected-ws', 'Chuyển sang đồng bộ WebSocket dự phòng.');
      }
    };
    dc.onmessage = (ev) => {
      try {
        const msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
        this.handleDataPayload(msg);
      } catch {
        // ignore
      }
    };
  }

  private cleanupRtc() {
    if (this.dataChannel) {
      this.dataChannel.close();
      this.dataChannel = null;
    }
    if (this.pc) {
      this.pc.close();
      this.pc = null;
    }
    this.callbacks.onRemoteVideoStream?.(null);
  }

  private handleWsMessage(msg: Record<string, unknown>) {
    const type = String(msg.type || '');

    if (type === 'error') {
      this.callbacks.onError?.(String(msg.message || 'Lỗi kết nối.'));
      return;
    }

    if (type === 'host:room-created') {
      this.roomCode = String(msg.roomCode);
      this.hostToken = String(msg.hostToken);
      if (Array.isArray(msg.iceServers)) {
        this.iceServers = msg.iceServers as RTCIceServer[];
      }
      this.callbacks.onStatusChange?.('room-ready', `Mã phòng ${this.roomCode} đã sẵn sàng.`);
      this.callbacks.onRoomCreated?.({
        roomCode: this.roomCode,
        hostToken: this.hostToken,
        expiresAt: Number(msg.expiresAt || Date.now() + 7200_000),
      });
      return;
    }

    if (type === 'host:rejoined') {
      this.callbacks.onStatusChange?.('room-ready', 'Đã khôi phục phiên trình chiếu.');
      return;
    }

    if (type === 'peer:waiting-approval') {
      this.callbacks.onStatusChange?.('waiting-approval', 'Đang chờ giáo viên xác nhận trên máy tính...');
      return;
    }

    if (type === 'peer:approved') {
      if (Array.isArray(msg.iceServers)) {
        this.iceServers = msg.iceServers as RTCIceServer[];
      }
      this.callbacks.onStatusChange?.('connected-ws', 'Đã kết nối với màn hình máy chiếu!');
      if (msg.snapshot && typeof msg.snapshot === 'object') {
        this.callbacks.onSnapshot?.(msg.snapshot as Partial<PresentationSyncState>, Number(msg.seq || 1));
      }
      return;
    }

    if (type === 'peer:revoked' || type === 'room:closed') {
      this.closedByUser = true;
      this.cleanupRtc();
      this.callbacks.onStatusChange?.('disconnected', String(msg.reason || 'Phiên đã kết thúc.'));
      this.callbacks.onError?.(String(msg.reason || 'Phiên đã kết thúc.'));
      return;
    }

    if (type === 'host:peer-request') {
      this.callbacks.onPeerRequest?.({
        id: String(msg.peerId),
        deviceName: String(msg.deviceName || 'Điện thoại'),
        approved: false,
        joinedAt: Number(msg.joinedAt || Date.now()),
      });
      return;
    }

    if (type === 'host:peer-updated') {
      this.callbacks.onPeerUpdated?.({
        id: String(msg.peerId),
        deviceName: String(msg.deviceName || 'Điện thoại'),
        approved: Boolean(msg.approved),
      });
      this.callbacks.onStatusChange?.('connected-ws', `Đã kết nối với ${String(msg.deviceName || 'điện thoại')}.`);
      return;
    }

    if (type === 'host:peer-disconnected') {
      this.callbacks.onPeerDisconnected?.(String(msg.peerId));
      this.cleanupRtc();
      this.callbacks.onStatusChange?.('room-ready', 'Điện thoại đã ngắt kết nối.');
      return;
    }

    if (type === 'rtc:offer') {
      void this.handleIncomingOffer(msg.sdp as RTCSessionDescriptionInit, msg.fromPeerId ? String(msg.fromPeerId) : undefined);
      return;
    }

    if (type === 'rtc:answer') {
      if (this.pc && msg.sdp) {
        void this.pc.setRemoteDescription(msg.sdp as RTCSessionDescriptionInit);
      }
      return;
    }

    if (type === 'rtc:ice-candidate') {
      if (this.pc && msg.candidate) {
        void this.pc.addIceCandidate(msg.candidate as RTCIceCandidateInit).catch(() => {});
      }
      return;
    }

    this.handleDataPayload(msg);
  }

  private async handleIncomingOffer(sdp: RTCSessionDescriptionInit, fromPeerId?: string) {
    if (!this.pc) {
      await this.initPeerConnection(false, fromPeerId);
    }
    if (!this.pc) return;
    await this.pc.setRemoteDescription(sdp);
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    this.sendWs({ type: 'rtc:answer', sdp: answer, targetPeerId: fromPeerId || this.activePeerId });
  }

  private handleDataPayload(msg: Record<string, unknown>) {
    const type = String(msg.type || '');

    if (type === 'sync:ack') {
      const eventId = String(msg.eventId || '');
      this.pendingAcks.delete(eventId);
      return;
    }

    if (type === 'sync:snapshot' && msg.snapshot && typeof msg.snapshot === 'object') {
      this.callbacks.onSnapshot?.(msg.snapshot as Partial<PresentationSyncState>, Number(msg.seq || 1));
      return;
    }

    if (type === 'sync:event') {
      const eventId = String(msg.eventId || '');
      if (eventId) {
        if (this.seenEvents.has(eventId)) return;
        this.seenEvents.add(eventId);
        if (this.seenEvents.size > 1000) {
          const first = this.seenEvents.values().next().value;
          if (first) this.seenEvents.delete(first);
        }
      }
      this.callbacks.onSyncEvent?.({
        eventId,
        seq: Number(msg.seq || 0),
        action: String(msg.action || ''),
        payload: (msg.payload as Record<string, unknown>) || {},
      });
      return;
    }

    if (type === 'photo:chunk') {
      const transferId = String(msg.transferId || '');
      const index = Number(msg.index || 0);
      const totalChunks = Number(msg.totalChunks || 1);
      const checksum = Number(msg.checksum || 0);
      const data = String(msg.data || '');

      let buf = this.photoBuffers.get(transferId);
      if (!buf) {
        buf = {
          total: totalChunks,
          checksum,
          studentName: String(msg.studentName || 'Bài làm học sinh'),
          hideName: Boolean(msg.hideName),
          chunks: new Array(totalChunks).fill(''),
          received: 0,
        };
        this.photoBuffers.set(transferId, buf);
      }

      if (!buf.chunks[index]) {
        buf.chunks[index] = data;
        buf.received += 1;
      }

      this.callbacks.onPhotoProgress?.({
        transferId,
        receivedChunks: buf.received,
        totalChunks: buf.total,
        percent: Math.round((buf.received / buf.total) * 100),
      });

      if (buf.received >= buf.total) {
        const joined = buf.chunks.join('');
        const verified = computeSimpleChecksum(joined) === buf.checksum;
        this.photoBuffers.delete(transferId);
        if (verified) {
          this.callbacks.onPhotoReceived?.({
            dataUrl: joined,
            studentName: buf.studentName,
            hideName: buf.hideName,
          });
        } else {
          this.callbacks.onError?.('Ảnh truyền sang bị lỗi toàn vẹn dữ liệu. Vui lòng bấm Gửi lại từ điện thoại.');
        }
      }
    }
  }
}

/**
 * Same-Device Laptop Test Bridge (BroadcastChannel API):
 * - Works ONLY between two tabs/windows in the SAME browser on the SAME device.
 * - Explicitly labeled as Same-Device Laptop Test Mode; NEVER replaces real 2-device Phone <-> Computer testing over WebRTC/Signaling.
 */
export class LaptopTestBroadcastBridge {
  private channel: BroadcastChannel | null = null;
  private readonly channelName = 'english-smart-laptop-test-v1';

  constructor(
    private role: 'host' | 'remote',
    private handlers: {
      onSyncEvent?: (ev: RemoteSyncEvent) => void;
      onSnapshot?: (snapshot: Partial<PresentationSyncState>) => void;
      onPeerPing?: () => void;
    },
  ) {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
    this.channel = new BroadcastChannel(this.channelName);
    this.channel.onmessage = (msg) => {
      const data = msg.data as { type?: string; from?: string; event?: RemoteSyncEvent; snapshot?: Partial<PresentationSyncState> } | null;
      if (!data || data.from === this.role) return;
      if (data.type === 'sync-event' && data.event) {
        this.handlers.onSyncEvent?.(data.event);
      } else if (data.type === 'snapshot' && data.snapshot) {
        this.handlers.onSnapshot?.(data.snapshot);
      } else if (data.type === 'ping') {
        this.handlers.onPeerPing?.();
      }
    };
  }

  public isSupported(): boolean {
    return this.channel !== null;
  }

  public sendPing() {
    this.channel?.postMessage({ type: 'ping', from: this.role });
  }

  public sendSyncEvent(action: string, payload?: Record<string, unknown>) {
    this.channel?.postMessage({
      type: 'sync-event',
      from: this.role,
      event: { eventId: `bc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, action, payload },
    });
  }

  public sendSnapshot(snapshot: Partial<PresentationSyncState>) {
    this.channel?.postMessage({ type: 'snapshot', from: this.role, snapshot });
  }

  public close() {
    this.channel?.close();
    this.channel = null;
  }
}

