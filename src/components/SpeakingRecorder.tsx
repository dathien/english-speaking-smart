import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Mic,
  MicOff,
  Play,
  Save,
  Square,
  Trash2,
  Volume2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  getPreferredAudioMimeType,
  isMediaRecorderSupported,
  isSpeechRecognitionSupported,
  speakText,
  startSpeechRecognition,
  stopSpeaking,
} from '../engines/SpeakingEngine';
import { db } from '../engines/StorageEngine';
import type { SavedRecording } from '../types';

interface SpeakingRecorderProps {
  lessonId: string;
  lessonTitle: string;
  promptText: string;
  modelAnswer?: string;
  studentId?: string;
  studentName?: string;
  defaultRate?: number;
  defaultAccent?: 'en-GB' | 'en-US';
  rate?: number;
  accent?: 'en-GB' | 'en-US';
  onRecordingSaved?: (recording: SavedRecording) => void;
}

export const SpeakingRecorder: React.FC<SpeakingRecorderProps> = ({
  lessonId,
  lessonTitle,
  promptText,
  modelAnswer,
  studentId,
  studentName,
  rate: initialRate,
  accent: initialAccent,
  defaultRate = initialRate ?? 1,
  defaultAccent = initialAccent ?? 'en-GB',
  onRecordingSaved,
}) => {
  const [rate, setRate] = useState<number>(defaultRate);
  const [accent, setAccent] = useState<'en-GB' | 'en-US'>(defaultAccent);
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcript, setTranscript] = useState('');
  const [notice, setNotice] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const stopRecognitionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopAllAudio();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, []);

  const stopAllAudio = () => {
    stopSpeaking();
    stopRecognitionRef.current?.();
    stopRecognitionRef.current = null;
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const handleStartRecording = async () => {
    setNotice('');
    setSavedFlag(false);
    setTranscript('');

    if (!isMediaRecorderSupported()) {
      setNotice('Trình duyệt hiện tại không hỗ trợ ghi âm MediaRecorder.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = getPreferredAudioMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      recorder.start();
      setIsRecording(true);
      setSeconds(0);
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);

      // Start optional speech recognition honestly without interrupting recording
      if (isSpeechRecognitionSupported()) {
        stopRecognitionRef.current = startSpeechRecognition(
          accent,
          (text) => setTranscript(text),
          (errMsg) => setNotice(errMsg),
          () => {}
        );
      } else {
        setNotice(
          'Trình duyệt không hỗ trợ chuyển giọng nói thành chữ. Hệ thống đang ghi âm bình thường để học sinh nghe lại và giáo viên nhận xét.'
        );
      }
    } catch {
      setNotice('Không thể mở micro. Vui lòng cho phép quyền micro trên trình duyệt rồi thử lại.');
    }
  };

  const handleStopRecording = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    stopRecognitionRef.current?.();
    stopRecognitionRef.current = null;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleSaveRecording = async () => {
    if (!audioBlob) return;
    const rec: SavedRecording = {
      id: `rec-${Date.now()}`,
      lessonId,
      lessonTitle,
      studentId,
      studentName: studentName || 'Học sinh tự luyện',
      promptText,
      mimeType: audioBlob.type || 'audio/webm',
      audioBlob,
      durationSeconds: Math.max(1, seconds),
      createdAt: Date.now(),
    };
    await db.recordings.put(rec);
    setSavedFlag(true);
    onRecordingSaved?.(rec);
  };

  const handleDeleteRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioBlob(null);
    setTranscript('');
    setSeconds(0);
    setSavedFlag(false);
  };

  const handleDownloadRecording = () => {
    if (!audioUrl) return;
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `speaking-${lessonId}-${Date.now()}.webm`;
    a.click();
  };

  const formatDuration = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      {/* Top Row: TTS Voice + Speed Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => speakText(promptText, { rate, accent, onError: (m) => setNotice(m) })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-base font-semibold text-white hover:bg-teal-700"
          >
            <Volume2 className="h-5 w-5" /> Nghe câu hỏi
          </button>
          {modelAnswer && (
            <button
              type="button"
              onClick={() => speakText(modelAnswer, { rate, accent, onError: (m) => setNotice(m) })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3.5 py-2 text-base font-semibold text-teal-900 hover:bg-teal-100"
            >
              <Play className="h-4 w-4" /> Nghe câu mẫu
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {([0.75, 1, 1.25] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(r)}
                className={`rounded-md px-2.5 py-1 text-sm font-semibold ${
                  rate === r ? 'bg-[#162C53] text-white' : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                {r}x
              </button>
            ))}
          </div>

          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(['en-GB', 'en-US'] as const).map((acc) => (
              <button
                key={acc}
                type="button"
                onClick={() => setAccent(acc)}
                className={`rounded-md px-2.5 py-1 text-sm font-semibold ${
                  accent === acc ? 'bg-[#162C53] text-white' : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                {acc === 'en-GB' ? 'Anh–Anh' : 'Anh–Mỹ'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Microphone Privacy Banner */}
      {isRecording && (
        <div className="flex items-center justify-between rounded-lg border border-red-300 bg-red-50 px-3.5 py-2 text-base font-semibold text-red-800">
          <span className="inline-flex items-center gap-2">
            <Mic className="h-5 w-5" /> ĐANG GHI ÂM BÀI NÓI — Micro đang hoạt động
          </span>
          <span className="font-mono text-lg tabular-nums">{formatDuration(seconds)}</span>
        </div>
      )}

      {/* Recording Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        {!isRecording ? (
          <button
            type="button"
            onClick={() => void handleStartRecording()}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-base font-bold text-white hover:bg-orange-700"
          >
            <Mic className="h-5 w-5" /> Bắt đầu ghi âm
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStopRecording}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-base font-bold text-white hover:bg-red-700"
          >
            <Square className="h-5 w-5" /> Dừng ghi âm
          </button>
        )}

        {audioUrl && (
          <>
            <audio controls src={audioUrl} className="h-10 max-w-full flex-1 min-w-[200px]" />
            <button
              type="button"
              onClick={() => void handleSaveRecording()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#162C53] px-3.5 py-2 text-base font-semibold text-white hover:bg-slate-800"
            >
              <Save className="h-4 w-4" /> Lưu bản ghi
            </button>
            <button
              type="button"
              onClick={handleDownloadRecording}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" /> Tải về
            </button>
            <button
              type="button"
              onClick={handleDeleteRecording}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-base font-medium text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" /> Xóa
            </button>
          </>
        )}
      </div>

      {savedFlag && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3.5 py-2 text-base font-medium text-emerald-900">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" /> Đã lưu bản ghi âm vào hồ sơ cục bộ trên thiết bị!
        </div>
      )}

      {/* Honest Speech Recognition Transcript & Model Comparison */}
      {transcript && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            Văn bản ghi nhận từ trình duyệt (chỉ dùng tham khảo — giáo viên nghe lại bản ghi để đánh giá phát âm & ngữ điệu chính xác):
          </p>
          <p className="text-base text-slate-900">“{transcript}”</p>
          {modelAnswer && (
            <div className="border-t border-slate-200 pt-2">
              <p className="text-sm font-semibold text-teal-800">So sánh với câu mẫu tham khảo:</p>
              <p className="text-base text-slate-800">{modelAnswer}</p>
            </div>
          )}
        </div>
      )}

      {notice && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>{notice}</span>
        </div>
      )}

      {!isRecording && !audioUrl && (
        <p className="flex items-center gap-1.5 text-sm text-slate-500">
          <MicOff className="h-4 w-4" /> Micro đang tắt. Bấm “Bắt đầu ghi âm” khi học sinh sẵn sàng nói.
        </p>
      )}
    </div>
  );
};
