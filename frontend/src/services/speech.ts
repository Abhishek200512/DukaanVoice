// Browser Speech Recognition and Speech Synthesis Service (English Only)

export type VoiceState = 'idle' | 'listening' | 'processing' | 'confirmation_required' | 'success' | 'error';

export interface MicDiagnostics {
  speechRecognitionSupported: boolean;
  speechSynthesisSupported: boolean;
  secureContext: boolean;
  permissionState: 'granted' | 'denied' | 'prompt' | 'unknown';
  hasAudioInputDevice: boolean | null;
  deviceLabel?: string;
}

interface SpeechServiceCallbacks {
  onStateChange: (state: VoiceState) => void;
  onTranscriptChange: (transcript: string, isFinal: boolean) => void;
  onError: (errorMsg: string) => void;
  onListeningEnd?: (receivedFinalResult: boolean, hadError: boolean) => void;
}

interface SpeakOptions {
  force?: boolean;
  onError?: (errorMsg: string) => void;
}

class SpeechService {
  private recognition: any = null;
  private isListening: boolean = false;
  private isStarting: boolean = false;
  private manualAbort: boolean = false;
  private receivedFinalResult: boolean = false;
  private hadError: boolean = false;
  private language: string = 'en-IN';
  private autoTts: boolean = true;
  private callbacks: SpeechServiceCallbacks | null = null;
  private synth: SpeechSynthesis | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      if ('speechSynthesis' in window) {
        this.synth = window.speechSynthesis;
        this.loadVoices();
        if (typeof this.synth.addEventListener === 'function') {
          this.synth.addEventListener('voiceschanged', () => this.loadVoices());
        }
      }
    }
  }

  private getSpeechRecognitionConstructor(): any {
    if (typeof window === 'undefined') return null;
    return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
  }

  private loadVoices() {
    if (!this.synth) return;
    const voices = this.synth.getVoices();
    if (voices && voices.length > 0) {
      this.cachedVoices = voices;
    }
  }

  public setCallbacks(callbacks: SpeechServiceCallbacks) {
    this.callbacks = callbacks;
  }

  public clearCallbacks() {
    this.callbacks = null;
  }

  public setLanguage(_lang: string) {
    this.language = 'en-IN';
    if (this.recognition) {
      this.recognition.lang = 'en-IN';
    }
  }

  public setAutoTts(enabled: boolean) {
    this.autoTts = enabled;
  }

  public getAutoTts(): boolean {
    return this.autoTts;
  }

  public isSupported(): boolean {
    return Boolean(this.getSpeechRecognitionConstructor());
  }

  public isSpeechSynthesisSupported(): boolean {
    return Boolean(this.synth);
  }

  public isSecureContext(): boolean {
    return typeof window !== 'undefined' ? Boolean(window.isSecureContext) : false;
  }

  public async getMicDiagnostics(): Promise<MicDiagnostics> {
    const diag: MicDiagnostics = {
      speechRecognitionSupported: this.isSupported(),
      speechSynthesisSupported: this.isSpeechSynthesisSupported(),
      secureContext: this.isSecureContext(),
      permissionState: 'unknown',
      hasAudioInputDevice: null,
    };

    if (typeof navigator === 'undefined') return diag;

    try {
      if (navigator.permissions && typeof navigator.permissions.query === 'function') {
        const status = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        diag.permissionState = status.state;
      }
    } catch {
      // Some browsers do not support querying 'microphone' permission
    }

    try {
      if (navigator.mediaDevices && typeof navigator.mediaDevices.enumerateDevices === 'function') {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioInputs = devices.filter((d) => d.kind === 'audioinput');
        diag.hasAudioInputDevice = audioInputs.length > 0;
        const labeled = audioInputs.find((d) => d.label);
        if (labeled) {
          diag.deviceLabel = labeled.label;
        }
      }
    } catch {
      // Ignore enumerateDevices errors
    }

    return diag;
  }

  private cleanupRecognition(instance: any) {
    if (!instance) return;
    instance.onstart = null;
    instance.onresult = null;
    instance.onerror = null;
    instance.onend = null;
  }

  private createRecognitionInstance(): any {
    const SpeechRecognitionCtor = this.getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor) return null;

    const instance = new SpeechRecognitionCtor();
    instance.continuous = false;
    instance.interimResults = true;
    instance.maxAlternatives = 1;
    instance.lang = this.language;

    instance.onstart = () => {
      this.isListening = true;
      this.isStarting = false;
      this.receivedFinalResult = false;
      this.hadError = false;
      this.callbacks?.onStateChange('listening');
    };

    instance.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = 0; i < event.results.length; ++i) {
        const item = event.results[i];
        const piece = item[0]?.transcript || '';
        if (item.isFinal) {
          finalTranscript += piece;
        } else {
          interimTranscript += piece;
        }
      }

      const combined = (finalTranscript || interimTranscript).trim();
      const hasFinal = Boolean(finalTranscript.trim());
      if (hasFinal) {
        this.receivedFinalResult = true;
      }

      if (combined) {
        this.callbacks?.onTranscriptChange(combined, hasFinal);
      }
    };

    instance.onerror = (event: any) => {
      this.isListening = false;
      this.isStarting = false;

      if (this.manualAbort && event.error === 'aborted') {
        return;
      }

      console.warn('Speech recognition error:', event.error);
      this.hadError = true;

      let userMsg = 'Microphone input was not detected. Please try again or type manually.';
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        userMsg = 'Microphone permission was denied. Please allow microphone access in your browser settings.';
      } else if (event.error === 'audio-capture') {
        userMsg = 'No microphone hardware was detected or microphone is busy. Please check your device or type manually.';
      } else if (event.error === 'no-speech') {
        userMsg = 'No speech was detected. Please speak clearly into your microphone or type manually below.';
      } else if (event.error === 'network') {
        userMsg = 'Browser speech service is unavailable (network error). Please use manual text entry below.';
      } else if (event.error === 'aborted') {
        userMsg = 'Voice capture was interrupted. Tap the microphone to try again.';
      }

      this.callbacks?.onError(userMsg);
      this.callbacks?.onStateChange('error');
    };

    instance.onend = () => {
      const wasAborted = this.manualAbort;
      const gotFinal = this.receivedFinalResult;
      const gotError = this.hadError;

      this.isListening = false;
      this.isStarting = false;
      this.manualAbort = false;

      if (this.recognition === instance) {
        this.cleanupRecognition(instance);
        this.recognition = null;
      }

      if (!wasAborted) {
        this.callbacks?.onListeningEnd?.(gotFinal, gotError);
      }
    };

    return instance;
  }

  public startListening() {
    if (!this.isSupported()) {
      this.callbacks?.onError('Your browser does not support SpeechRecognition. Please use desktop Chrome or Edge, or type manually below.');
      this.callbacks?.onStateChange('error');
      return;
    }

    if (!this.isSecureContext()) {
      this.callbacks?.onError('Microphone access requires a secure context (http://localhost or HTTPS). Please use manual text entry below.');
      this.callbacks?.onStateChange('error');
      return;
    }

    if (this.isListening || this.isStarting) {
      return;
    }

    // Abort any leftover recognition object before creating a fresh session
    if (this.recognition) {
      try {
        this.cleanupRecognition(this.recognition);
        this.recognition.abort();
      } catch {
        // Ignore cleanup errors
      }
      this.recognition = null;
    }

    this.isStarting = true;
    this.manualAbort = false;
    this.receivedFinalResult = false;
    this.hadError = false;
    this.stopSpeaking();

    const instance = this.createRecognitionInstance();
    if (!instance) {
      this.isStarting = false;
      this.callbacks?.onError('Unable to initialize browser speech recognition.');
      this.callbacks?.onStateChange('error');
      return;
    }

    this.recognition = instance;

    try {
      // Call start() synchronously so browser preserves user gesture & connects mic directly
      instance.start();
    } catch (e: any) {
      this.isStarting = false;
      this.cleanupRecognition(instance);
      this.recognition = null;
      console.warn('SpeechRecognition start failed:', e);
      this.callbacks?.onError('Could not start speech recognition. Please try again or type manually.');
      this.callbacks?.onStateChange('error');
    }
  }

  public stopListening() {
    this.isStarting = false;
    if (this.recognition && this.isListening) {
      try {
        // Use stop() so any captured audio finalizes and triggers onresult -> onend
        this.recognition.stop();
      } catch (e) {
        console.error('Error stopping speech recognition', e);
        this.isListening = false;
      }
    }
  }

  public abortListening() {
    this.manualAbort = true;
    this.isStarting = false;
    this.isListening = false;
    if (this.recognition) {
      try {
        this.cleanupRecognition(this.recognition);
        this.recognition.abort();
      } catch {
        // Ignore abort errors
      }
      this.recognition = null;
    }
  }

  public speak(text: string, _lang?: string, onEnd?: () => void, options?: SpeakOptions): boolean {
    if (!this.synth) {
      if (options?.force || this.autoTts) {
        options?.onError?.('Audio speech playback (SpeechSynthesis) is not supported in this browser.');
      }
      if (onEnd) onEnd();
      return false;
    }

    if (!this.autoTts && !options?.force) {
      if (onEnd) onEnd();
      return false;
    }

    try {
      this.synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      if (this.cachedVoices.length === 0) {
        this.loadVoices();
      }
      const voices = this.cachedVoices.length > 0 ? this.cachedVoices : this.synth.getVoices();
      const matchedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase().includes('en-in') ||
          v.lang.toLowerCase().includes('en-gb') ||
          v.lang.toLowerCase().includes('en-us') ||
          v.lang.toLowerCase().startsWith('en')
      );
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        if (onEnd) onEnd();
      };
      utterance.onerror = (event: any) => {
        const errCode = event?.error;
        if (errCode !== 'canceled' && errCode !== 'interrupted') {
          console.warn('Speech synthesis error:', errCode);
          options?.onError?.('Unable to play audio response on this device.');
        }
        if (onEnd) onEnd();
      };

      this.synth.speak(utterance);
      if (this.synth.paused) {
        this.synth.resume();
      }
      return true;
    } catch (e) {
      console.warn('Speech synthesis failed', e);
      options?.onError?.('Speech synthesis failed on this browser.');
      if (onEnd) onEnd();
      return false;
    }
  }

  public stopSpeaking() {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}

export const speechService = new SpeechService();
