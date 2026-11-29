/**
 * Speaking Engine: Web Speech API (TTS + SpeechRecognition) and MediaRecorder.
 * Strictly honest: never generates fake pronunciation scores.
 */

export interface TTSOptions {
  rate?: number; // 0.75 | 1 | 1.25
  accent?: 'en-GB' | 'en-US';
  lang?: 'en-GB' | 'en-US';
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export function isTTSSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getEnglishVoices(): { gb: SpeechSynthesisVoice[]; us: SpeechSynthesisVoice[]; all: SpeechSynthesisVoice[] } {
  if (!isTTSSupported()) return { gb: [], us: [], all: [] };
  const voices = window.speechSynthesis.getVoices();
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const gb = en.filter((v) => v.lang.toLowerCase().includes('gb') || v.lang.toLowerCase().includes('uk'));
  const us = en.filter((v) => v.lang.toLowerCase().includes('us'));
  return { gb, us, all: en };
}

export function stopSpeaking(): void {
  if (isTTSSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(text: string, options: TTSOptions = {}): void {
  if (!isTTSSupported()) {
    options.onError?.('Trình duyệt hiện tại không hỗ trợ đọc văn bản (Text-to-Speech).');
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const resolvedAccent = options.accent ?? options.lang ?? 'en-GB';
  utterance.rate = options.rate ?? 1;
  utterance.lang = resolvedAccent;

  const { gb, us, all } = getEnglishVoices();
  const preferredList = resolvedAccent === 'en-US' ? us : gb;
  const selectedVoice = preferredList[0] || all[0];
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => {
    options.onError?.('Không thể phát giọng đọc lúc này. Nếu đang ngoại tuyến, hãy kiểm tra gói giọng đọc cục bộ trên thiết bị.');
  };

  window.speechSynthesis.speak(utterance);
}

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function startSpeechRecognition(
  lang: 'en-GB' | 'en-US',
  onTranscript: (text: string, isFinal: boolean) => void,
  onStatusError: (msg: string) => void,
  onEnd: () => void
): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    onStatusError(
      'Trình duyệt không hỗ trợ nhận diện giọng nói trực tiếp. Bạn vẫn có thể ghi âm bài nói và nghe lại để giáo viên nhận xét.'
    );
    return null;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    onStatusError(
      'Nhận diện giọng nói của trình duyệt thường cần kết nối Internet. Hệ thống đã chuyển sang chế độ ghi âm cục bộ để không gián đoạn bài học.'
    );
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = lang;
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let combined = '';
    for (let i = 0; i < event.results.length; i++) {
      combined += event.results[i][0]?.transcript || '';
    }
    onTranscript(combined.trim(), true);
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed') {
      onStatusError('Chưa được cấp quyền micro. Vui lòng cho phép truy cập micro trên trình duyệt.');
    } else if (event.error === 'network') {
      onStatusError('Mất kết nối tới dịch vụ nhận diện giọng nói. Hãy tiếp tục ghi âm để giáo viên đánh giá.');
    } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
      onStatusError(`Không thể nhận diện giọng nói (${event.error}). Bạn vẫn có thể ghi âm bình thường.`);
    }
  };

  recognition.onend = () => onEnd();
  recognition.start();

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}

export function isMediaRecorderSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export function getPreferredAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}
