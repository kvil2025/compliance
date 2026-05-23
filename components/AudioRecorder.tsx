'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import {
    Mic,
    MicOff,
    Square,
    Play,
    Pause,
    Upload,
    Trash2,
    FileAudio,
    Loader2,
    Volume2,
    AlertCircle,
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════
// 🎙️ AudioRecorder Component
// Graba audio del micrófono con MediaRecorder API
// Transcribción en vivo con Web Speech API (español)
// Permite subir archivos de audio existentes
// ═══════════════════════════════════════════════════════════

interface AudioRecorderProps {
    onAudioCaptured: (audioBlob: Blob, fileName: string) => void;
    onTranscriptUpdate: (transcript: string) => void;
    existingAudioUrl?: string;
    existingTranscript?: string;
    compact?: boolean;
}

interface RecordingState {
    isRecording: boolean;
    isPaused: boolean;
    duration: number;
    audioBlob: Blob | null;
    audioUrl: string | null;
    fileName: string;
}

// Check if Web Speech API is available
const isSpeechRecognitionSupported = () => {
    if (typeof window === 'undefined') return false;
    return !!(
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition
    );
};

export function AudioRecorder({
    onAudioCaptured,
    onTranscriptUpdate,
    existingAudioUrl,
    existingTranscript,
    compact = false,
}: AudioRecorderProps) {
    // Recording state
    const [recording, setRecording] = useState<RecordingState>({
        isRecording: false,
        isPaused: false,
        duration: 0,
        audioBlob: null,
        audioUrl: existingAudioUrl || null,
        fileName: '',
    });

    // Transcription state
    const [transcript, setTranscript] = useState(existingTranscript || '');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [speechSupported, setSpeechSupported] = useState(true);

    // Playback state
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackTime, setPlaybackTime] = useState(0);
    const [playbackDuration, setPlaybackDuration] = useState(0);

    // Error state
    const [error, setError] = useState<string | null>(null);

    // Refs
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
    const recognitionRef = useRef<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const isMountedRef = useRef(true);
    const streamRef = useRef<MediaStream | null>(null);

    // Check speech support on mount
    useEffect(() => {
        setSpeechSupported(isSpeechRecognitionSupported());
    }, []);

    // Clean up on unmount
    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            if (timerRef.current) clearInterval(timerRef.current);
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.onend = null; // Break auto-restart loop
                    recognitionRef.current.stop();
                } catch (e) { }
            }
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
        };
    }, []);

    // ─── Speech Recognition Setup ──────────────────────────
    const startSpeechRecognition = useCallback(() => {
        if (!isSpeechRecognitionSupported()) return;

        const SpeechRecognition =
            (window as any).SpeechRecognition ||
            (window as any).webkitSpeechRecognition;

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'es-CL'; // Español de Chile

        recognition.onresult = (event: any) => {
            let interim = '';
            let final = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) {
                    final += result[0].transcript + ' ';
                } else {
                    interim += result[0].transcript;
                }
            }

            if (isMountedRef.current) {
                if (final) {
                    setTranscript(prev => {
                        const updated = prev + final;
                        onTranscriptUpdate(updated);
                        return updated;
                    });
                }
                setInterimTranscript(interim);
            }
        };

        recognition.onerror = (event: any) => {
            console.warn('Speech recognition error:', event.error);
            if (isMountedRef.current && event.error === 'not-allowed') {
                setError('Permisos de micrófono denegados para transcripción');
            }
        };

        recognition.onend = () => {
            if (!isMountedRef.current) return;
            // Auto-restart if still recording
            if (mediaRecorderRef.current?.state === 'recording') {
                try {
                    recognition.start();
                } catch (e) { }
            } else {
                setIsTranscribing(false);
            }
        };

        recognitionRef.current = recognition;

        try {
            recognition.start();
            if (isMountedRef.current) {
                setIsTranscribing(true);
            }
        } catch (e) {
            console.warn('Could not start speech recognition:', e);
        }
    }, [onTranscriptUpdate]);

    // ─── Recording Controls ────────────────────────────────
    const startRecording = useCallback(async () => {
        setError(null);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    sampleRate: 44100,
                },
            });

            streamRef.current = stream;

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                    ? 'audio/webm;codecs=opus'
                    : 'audio/webm',
            });

            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const audioUrl = URL.createObjectURL(audioBlob);
                const fileName = `reunion_${new Date().toISOString().slice(0, 10)}_${Date.now()}.webm`;

                if (isMountedRef.current) {
                    setRecording(prev => ({
                        ...prev,
                        isRecording: false,
                        audioBlob,
                        audioUrl,
                        fileName,
                    }));

                    onAudioCaptured(audioBlob, fileName);
                }

                // Stop all tracks
                if (streamRef.current) {
                    streamRef.current.getTracks().forEach(track => track.stop());
                    streamRef.current = null;
                }
            };

            mediaRecorder.start(1000); // Collect data every second
            mediaRecorderRef.current = mediaRecorder;

            // Start timer
            const startTime = Date.now();
            timerRef.current = setInterval(() => {
                if (isMountedRef.current) {
                    setRecording(prev => ({
                        ...prev,
                        duration: Math.floor((Date.now() - startTime) / 1000),
                    }));
                }
            }, 1000);

            if (isMountedRef.current) {
                setRecording(prev => ({
                    ...prev,
                    isRecording: true,
                    isPaused: false,
                    duration: 0,
                    audioBlob: null,
                    audioUrl: null,
                }));
            }

            // Start speech recognition
            startSpeechRecognition();

        } catch (err: any) {
            if (isMountedRef.current) {
                if (err.name === 'NotAllowedError') {
                    setError('Permiso de micrófono denegado. Habilita el micrófono en la configuración del navegador.');
                } else if (err.name === 'NotFoundError') {
                    setError('No se encontró micrófono. Conecta un micrófono e intenta de nuevo.');
                } else {
                    setError('Error al iniciar la grabación: ' + err.message);
                }
            }
        }
    }, [onAudioCaptured, startSpeechRecognition]);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }

        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }

        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch (e) { }
        }

        setIsTranscribing(false);
        setInterimTranscript('');
    }, []);

    // ─── File Upload ───────────────────────────────────────
    const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/m4a', 'audio/ogg', 'audio/webm', 'audio/mp4'];
        if (!validTypes.some(type => file.type.startsWith(type.split('/')[0]))) {
            setError('Formato no soportado. Usa MP3, WAV, M4A, OGG o WebM.');
            return;
        }

        // Max 100MB
        if (file.size > 100 * 1024 * 1024) {
            setError('El archivo es muy grande. Máximo 100MB.');
            return;
        }

        const audioUrl = URL.createObjectURL(file);
        setRecording(prev => ({
            ...prev,
            audioBlob: file,
            audioUrl,
            fileName: file.name,
        }));

        onAudioCaptured(file, file.name);
        setError(null);
    }, [onAudioCaptured]);

    // ─── Playback Controls ─────────────────────────────────
    const togglePlayback = useCallback(() => {
        if (!audioPlayerRef.current) return;

        if (isPlaying) {
            audioPlayerRef.current.pause();
        } else {
            audioPlayerRef.current.play();
        }
        setIsPlaying(!isPlaying);
    }, [isPlaying]);

    // ─── Delete Audio ──────────────────────────────────────
    const deleteAudio = useCallback(() => {
        if (recording.audioUrl && !existingAudioUrl) {
            URL.revokeObjectURL(recording.audioUrl);
        }
        setRecording({
            isRecording: false,
            isPaused: false,
            duration: 0,
            audioBlob: null,
            audioUrl: null,
            fileName: '',
        });
        setTranscript('');
        setInterimTranscript('');
    }, [recording.audioUrl, existingAudioUrl]);

    // ─── Format Time ───────────────────────────────────────
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // ═════════════════════════════════════════════════════════
    // RENDER
    // ═════════════════════════════════════════════════════════

    return (
        <div className="space-y-4">
            {/* Error Message */}
            {error && (
                <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium">{error}</p>
                        <button
                            onClick={() => setError(null)}
                            className="text-xs underline mt-1 hover:text-red-900"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            )}

            {/* Recording Controls */}
            {!recording.audioUrl && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                    {recording.isRecording ? (
                        /* ── RECORDING IN PROGRESS ── */
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                            <Mic className="w-6 h-6 text-red-600" />
                                        </div>
                                        <div className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-red-600 uppercase tracking-wide">
                                            Grabando...
                                        </p>
                                        <p className="text-2xl font-mono font-bold text-slate-900">
                                            {formatTime(recording.duration)}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={stopRecording}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-xl 
                                             hover:bg-red-700 transition-colors shadow-lg shadow-red-500/25"
                                >
                                    <Square className="w-4 h-4 fill-current" />
                                    <span className="font-medium">Detener</span>
                                </button>
                            </div>

                            {/* Live Audio Level Indicator */}
                            <div className="flex items-center gap-1 h-8 px-2">
                                {Array.from({ length: 30 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="flex-1 bg-red-400 rounded-full transition-all duration-150"
                                        style={{
                                            height: `${Math.random() * 100}%`,
                                            opacity: recording.isRecording ? 0.3 + Math.random() * 0.7 : 0.2,
                                            animationDelay: `${i * 50}ms`,
                                        }}
                                    />
                                ))}
                            </div>

                            {/* Transcription Status */}
                            {isTranscribing && (
                                <div className="flex items-center gap-2 text-sm text-emerald-600">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Transcribiendo en tiempo real...</span>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* ── START RECORDING / UPLOAD ── */
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                            <button
                                onClick={startRecording}
                                className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-red-600 to-orange-600 
                                         text-white rounded-xl hover:from-red-700 hover:to-orange-700 
                                         transition-all shadow-lg shadow-red-500/25 hover:shadow-xl hover:scale-[1.02]
                                         w-full sm:w-auto justify-center"
                            >
                                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                    <Mic className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="font-bold">Grabar Reunión</p>
                                    <p className="text-xs opacity-80">Micrófono + transcripción en vivo</p>
                                </div>
                            </button>

                            <div className="text-slate-400 text-sm font-medium">o</div>

                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center gap-3 px-6 py-4 border-2 border-dashed border-slate-300 
                                         text-slate-600 rounded-xl hover:border-primary-400 hover:text-primary-700 
                                         hover:bg-primary-50/50 transition-all w-full sm:w-auto justify-center"
                            >
                                <Upload className="w-5 h-5" />
                                <div className="text-left">
                                    <p className="font-medium">Subir Audio</p>
                                    <p className="text-xs opacity-70">MP3, WAV, M4A (máx 100MB)</p>
                                </div>
                            </button>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="audio/*"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </div>
                    )}
                </div>
            )}

            {/* Audio Player (after recording or upload) */}
            {recording.audioUrl && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={togglePlayback}
                            className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center 
                                     hover:bg-primary-200 transition-colors flex-shrink-0"
                        >
                            {isPlaying ? (
                                <Pause className="w-5 h-5 text-primary-700" />
                            ) : (
                                <Play className="w-5 h-5 text-primary-700 ml-0.5" />
                            )}
                        </button>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <FileAudio className="w-4 h-4 text-slate-400" />
                                <p className="text-sm font-medium text-slate-900 truncate">
                                    {recording.fileName || 'Audio de reunión'}
                                </p>
                            </div>

                            {/* Progress Bar */}
                            <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all"
                                    style={{
                                        width: playbackDuration > 0
                                            ? `${(playbackTime / playbackDuration) * 100}%`
                                            : '0%',
                                    }}
                                />
                            </div>

                            <div className="flex justify-between mt-1">
                                <span className="text-xs text-slate-400">{formatTime(Math.floor(playbackTime))}</span>
                                <span className="text-xs text-slate-400">
                                    {recording.duration > 0
                                        ? formatTime(recording.duration)
                                        : playbackDuration > 0
                                            ? formatTime(Math.floor(playbackDuration))
                                            : '--:--'}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={deleteAudio}
                            className="w-10 h-10 text-slate-400 hover:text-red-600 hover:bg-red-50 
                                     rounded-full flex items-center justify-center transition-colors flex-shrink-0"
                            title="Eliminar audio"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Hidden audio element */}
                    <audio
                        ref={audioPlayerRef}
                        src={recording.audioUrl}
                        onTimeUpdate={(e) => setPlaybackTime((e.target as HTMLAudioElement).currentTime)}
                        onLoadedMetadata={(e) => setPlaybackDuration((e.target as HTMLAudioElement).duration)}
                        onEnded={() => setIsPlaying(false)}
                    />
                </div>
            )}

            {/* Live Transcript */}
            {(transcript || interimTranscript || isTranscribing) && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Volume2 className="w-4 h-4 text-emerald-600" />
                            <h4 className="text-sm font-semibold text-slate-900">Transcripción</h4>
                        </div>
                        {isTranscribing && (
                            <span className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                En vivo
                            </span>
                        )}
                        {!speechSupported && (
                            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                                Tu navegador no soporta transcripción en vivo
                            </span>
                        )}
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 max-h-48 overflow-y-auto">
                        <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                            {transcript}
                            {interimTranscript && (
                                <span className="text-slate-400 italic">{interimTranscript}</span>
                            )}
                            {!transcript && !interimTranscript && isTranscribing && (
                                <span className="text-slate-400 italic">Esperando audio...</span>
                            )}
                        </p>
                    </div>

                    {transcript && (
                        <div className="flex justify-end mt-2">
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(transcript);
                                }}
                                className="text-xs text-primary-600 hover:text-primary-700 font-medium hover:underline"
                            >
                                Copiar transcripción
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
