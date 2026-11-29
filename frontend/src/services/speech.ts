// Browser Speech Recognition and Speech Synthesis Service (English Only)

export type VoiceState = 'idle' | 'listening' | 'processing' | 'confirmation_required' | 'success' | 'error';

interface SpeechServiceCallbacks {
  onStateChange: (state: VoiceState) => void;
  onTranscriptChange: (transcript: string, isFinal: boolean) => void;
  onError: (errorMsg: string) => void;
}

class SpeechService {
  private recognition: any = null;
  private isListening: boolean = false;
  private language: string = 'en-IN';
  private autoTts: boolean = true;
  private callbacks: SpeechServiceCallbacks | null = null;
  private synth: SpeechSynthesis | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;
        this.recognition.lang = 'en-IN';
        this.setupRecognitionListeners();
      }

      if ('speechSynthesis' in window) {
        this.synth = window.speechSynthesis;
      }
    }
  }

  public setCallbacks(callbacks: SpeechServiceCallbacks) {
    this.callbacks = callbacks;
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

  public isSupported(): boolean {
    return Boolean(this.recognition);
  }

  private setupRecognitionListeners() {
    if (!this.recognition) return;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.callbacks?.onStateChange('listening');
    };

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          finalTranscript += item[0].transcript;
        } else {
          interimTranscript += item[0].transcript;
        }
      }

      const text = finalTranscript || interimTranscript;
      this.callbacks?.onTranscriptChange(text, Boolean(finalTranscript));
    };

    this.recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      this.isListening = false;
      let userMsg = 'Microphone input was not detected. Please try again or type manually.';
      if (event.error === 'not-allowed') {
        userMsg = 'Microphone permission was denied. Please allow microphone access in your browser settings.';
      } else if (event.error === 'no-speech') {
        userMsg = 'No speech detected. Please speak clearly.';
      }
      this.callbacks?.onError(userMsg);
      this.callbacks?.onStateChange('error');
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };
  }

  public startListening() {
    if (!this.recognition) {
      this.callbacks?.onError('Your browser does not support speech recognition. Please type your command in the text box below.');
      this.callbacks?.onStateChange('error');
      return;
    }

    try {
      this.recognition.lang = this.language;
      this.recognition.start();
    } catch (e: any) {
      try {
        this.recognition.stop();
        this.recognition.start();
      } catch (err) {
        console.error('Failed to restart speech recognition', err);
      }
    }
  }

  public stopListening() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        console.error('Error stopping speech recognition', e);
      }
    }
    this.isListening = false;
  }

  public speak(text: string, _lang?: string, onEnd?: () => void) {
    if (!this.synth || !this.autoTts) {
      if (onEnd) onEnd();
      return;
    }

    try {
      this.synth.cancel(); // Stop any pending speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      // Select natural English voice
      const voices = this.synth.getVoices();
      const matchedVoice = voices.find(v => v.lang.toLowerCase().includes('en-in') || v.lang.toLowerCase().includes('en-gb') || v.lang.toLowerCase().includes('en-us') || v.lang.toLowerCase().startsWith('en'));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      if (onEnd) {
        utterance.onend = () => onEnd();
        utterance.onerror = () => onEnd();
      }

      this.synth.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis failed', e);
      if (onEnd) onEnd();
    }
  }

  public stopSpeaking() {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}

export const speechService = new SpeechService();
