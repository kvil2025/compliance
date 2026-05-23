import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AudioRecorder } from '@/components/AudioRecorder';

// Mock de framer-motion para evitar errores de renderizado de animaciones en jsdom
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock de MediaRecorder
class MockMediaRecorder {
  state = 'inactive';
  onstart = null;
  onstop = null;
  ondataavailable = null;

  constructor(public stream: any) {}

  start() {
    this.state = 'recording';
    if (this.onstart) (this.onstart as any)();
  }

  stop() {
    this.state = 'inactive';
    if (this.ondataavailable) {
      (this.ondataavailable as any)({ data: new Blob(['audio-mock'], { type: 'audio/webm' }) });
    }
    if (this.onstop) (this.onstop as any)();
  }
}

// Inyección en el entorno global
Object.defineProperty(window, 'MediaRecorder', { value: MockMediaRecorder });
Object.defineProperty(navigator, 'mediaDevices', {
  value: {
    getUserMedia: vi.fn().mockResolvedValue({
      getTracks: () => [
        {
          stop: vi.fn(),
          enabled: true,
        },
      ],
    }),
  },
  configurable: true,
});

// Mock de SpeechRecognition
class MockSpeechRecognition {
  continuous = false;
  interimResults = false;
  lang = 'es-CL';
  onstart = null;
  onresult = null;
  onerror = null;
  onend = null;

  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
}

Object.defineProperty(window, 'webkitSpeechRecognition', { value: MockSpeechRecognition });
Object.defineProperty(window, 'SpeechRecognition', { value: MockSpeechRecognition });

describe('Componente AudioRecorder', () => {
  const mockOnAudioCaptured = vi.fn();
  const mockOnTranscriptUpdate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar el botón de inicio de grabación por defecto', () => {
    render(<AudioRecorder onAudioCaptured={mockOnAudioCaptured} onTranscriptUpdate={mockOnTranscriptUpdate} />);
    const recordButton = screen.getByRole('button', { name: /grabar reunión/i });
    expect(recordButton).toBeInTheDocument();
  });

  it('debe iniciar la grabación al hacer click en el botón', async () => {
    render(<AudioRecorder onAudioCaptured={mockOnAudioCaptured} onTranscriptUpdate={mockOnTranscriptUpdate} />);
    const recordButton = screen.getByRole('button', { name: /grabar reunión/i });

    await act(async () => {
      fireEvent.click(recordButton);
    });

    // Validar llamada a getUserMedia del mock global
    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalled();
  });
});
