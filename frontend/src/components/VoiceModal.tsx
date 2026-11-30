import React, { useState, useEffect, useRef } from 'react';
import { speechService } from '../services/speech';
import type { VoiceState } from '../services/speech';
import { api } from '../services/api';
import type { VoiceResponse } from '../types';

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessTransaction?: () => void;
  initialPrompt?: string;
}

export const VoiceModal: React.FC<VoiceModalProps> = ({
  isOpen,
  onClose,
  onSuccessTransaction,
  initialPrompt,
}) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState<string>('');
  const transcriptRef = useRef<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editText, setEditText] = useState<string>('');
  const [parsedResponse, setParsedResponse] = useState<VoiceResponse | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const selectedLang = 'en-IN';
  const [, setIsSupported] = useState<boolean>(true);

  const updateTranscript = (text: string) => {
    transcriptRef.current = text;
    setTranscript(text);
    setEditText(text);
  };

  useEffect(() => {
    setIsSupported(speechService.isSupported());

    speechService.setCallbacks({
      onStateChange: (state) => {
        setVoiceState(state);
        if (state === 'listening') {
          setStatusMessage('Listening... Please speak your command');
        }
      },
      onTranscriptChange: (text, isFinal) => {
        updateTranscript(text);
        if (isFinal && text.trim()) {
          speechService.stopListening();
          handleParseTranscript(text);
        }
      },
      onError: (msg) => {
        setStatusMessage(msg);
        setVoiceState('error');
      },
      onListeningEnd: (receivedFinalResult, hadError) => {
        if (!receivedFinalResult && !hadError) {
          const latest = transcriptRef.current.trim();
          if (latest) {
            handleParseTranscript(latest);
          } else {
            setVoiceState('idle');
            setStatusMessage('No speech captured. Tap the microphone to try again or edit manually.');
          }
        }
      },
    });

    if (isOpen) {
      if (initialPrompt) {
        updateTranscript(initialPrompt);
        handleParseTranscript(initialPrompt);
      } else {
        handleStartListening();
      }
    } else {
      speechService.abortListening();
      speechService.stopSpeaking();
      resetState();
    }

    return () => {
      speechService.abortListening();
      speechService.stopSpeaking();
      speechService.clearCallbacks();
    };
  }, [isOpen, initialPrompt]);

  const resetState = () => {
    setVoiceState('idle');
    updateTranscript('');
    setIsEditing(false);
    setParsedResponse(null);
    setStatusMessage('');
  };

  const handleStartListening = () => {
    resetState();
    speechService.setLanguage(selectedLang);
    setStatusMessage('Starting microphone & speech recognition...');
    speechService.startListening();
  };

  const handleStopListening = () => {
    speechService.stopListening();
    const latest = transcriptRef.current.trim();
    if (latest) {
      handleParseTranscript(latest);
    } else {
      setVoiceState('idle');
      setStatusMessage('Listening stopped. Tap the microphone to speak or edit manually.');
    }
  };

  const handleParseTranscript = async (textToParse: string) => {
    setVoiceState('processing');
    setStatusMessage('Analyzing voice command with AI...');
    try {
      const response = await api.parseVoice(textToParse, selectedLang);
      setParsedResponse(response);

      if (response.status === 'ERROR') {
        setVoiceState('error');
        setStatusMessage(response.confirmation_prompt || 'Could not understand command. Please repeat or edit manually.');
        speechService.speak(response.spoken_response, selectedLang);
      } else if (response.requires_confirmation) {
        setVoiceState('confirmation_required');
        setStatusMessage(response.confirmation_prompt);
        speechService.speak(response.spoken_response, selectedLang);
      } else {
        await handleConfirmExecute(response);
      }
    } catch (err: any) {
      console.error(err);
      setVoiceState('error');
      setStatusMessage('Error connecting to server. Please try again.');
    }
  };

  const handleConfirmExecute = async (responseToExecute?: VoiceResponse) => {
    const current = responseToExecute || parsedResponse;
    if (!current) return;

    setVoiceState('processing');
    setStatusMessage('Saving transaction securely...');
    try {
      const execRes = await api.confirmExecuteVoice({
        intent: current.intent,
        parameters: current.parameters,
        transcript: transcript || editText,
        language: selectedLang,
      });

      setParsedResponse(execRes);
      if (execRes.status === 'EXECUTED') {
        setVoiceState('success');
        setStatusMessage(execRes.success_message || 'Transaction recorded successfully!');
        speechService.speak(execRes.spoken_response, selectedLang);
        if (onSuccessTransaction) {
          onSuccessTransaction();
        }
      } else {
        setVoiceState('error');
        setStatusMessage(execRes.confirmation_prompt || 'Transaction execution failed.');
      }
    } catch (err: any) {
      console.error(err);
      setVoiceState('error');
      setStatusMessage('Failed to save transaction.');
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editText.trim()) return;
    updateTranscript(editText);
    setIsEditing(false);
    handleParseTranscript(editText);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-surface rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-surface-container-high max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-surface-container-low border-b border-surface-container-high flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-xs">
              <span className="material-symbols-outlined text-[20px]">mic</span>
            </span>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                Live Voice Assistant
              </h2>
              <p className="font-label-sm text-label-sm text-on-surface-variant">
                Speak to Enter • Natural English Voice Commands
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-xs bg-surface-container-highest px-2 py-1 rounded-lg text-on-surface font-semibold">
              English (en-IN)
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-highest transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Central Interactive Mic Visualizer */}
          <div className="flex flex-col items-center justify-center py-4 relative">
            {/* Concentric Aura Waveforms */}
            {voiceState === 'listening' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-48 rounded-full bg-primary-fixed/20 animate-ping opacity-40"></div>
                <div className="w-36 h-36 rounded-full bg-primary-fixed-dim/30 animate-pulse"></div>
              </div>
            )}

            {/* Mic Trigger Button */}
            <button
              onClick={() => {
                if (voiceState === 'listening') {
                  handleStopListening();
                } else {
                  handleStartListening();
                }
              }}
              className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-xl active:scale-95 ${
                voiceState === 'listening'
                  ? 'bg-primary text-on-primary ring-8 ring-primary-fixed/40'
                  : voiceState === 'processing'
                  ? 'bg-secondary text-on-secondary animate-pulse'
                  : voiceState === 'success'
                  ? 'bg-tertiary text-on-tertiary'
                  : 'bg-primary text-on-primary hover:bg-primary-container'
              }`}
            >
              <span className="material-symbols-outlined text-[40px]">
                {voiceState === 'listening' ? 'graphic_eq' : voiceState === 'success' ? 'check' : 'mic'}
              </span>
              <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-primary-fixed">
                {voiceState === 'listening' ? 'Listening' : 'Speak'}
              </span>
            </button>

            {/* State Pill */}
            <div className="mt-3 flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high">
              <span
                className={`w-2 h-2 rounded-full ${
                  voiceState === 'listening'
                    ? 'bg-primary animate-ping'
                    : voiceState === 'processing'
                    ? 'bg-secondary animate-pulse'
                    : voiceState === 'success'
                    ? 'bg-tertiary'
                    : 'bg-outline'
                }`}
              ></span>
              <span className="font-label-sm text-label-sm text-on-surface font-semibold">
                {voiceState === 'listening' && 'Listening... Speak now'}
                {voiceState === 'processing' && 'Processing AI command...'}
                {voiceState === 'confirmation_required' && 'Confirmation Required • Please Review'}
                {voiceState === 'success' && 'Transaction Recorded Successfully!'}
                {voiceState === 'error' && 'Try Again or Type Below'}
                {voiceState === 'idle' && 'Tap Mic to Speak'}
              </span>
            </div>

            {/* Equalizer Bars */}
            {voiceState === 'listening' && (
              <div className="flex items-end gap-1.5 h-6 mt-3 px-3 py-1 bg-surface-container rounded-lg">
                <span className="w-1 bg-primary rounded-full animate-bounce h-3"></span>
                <span className="w-1 bg-primary-container rounded-full animate-pulse h-6"></span>
                <span className="w-1 bg-primary rounded-full animate-bounce h-5"></span>
                <span className="w-1 bg-primary-container rounded-full animate-pulse h-4"></span>
                <span className="w-1 bg-primary rounded-full animate-bounce h-2"></span>
              </div>
            )}
          </div>

          {/* Live Speech-to-Text Transcription Box */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-surface-container-high">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-primary">record_voice_over</span>
                Live Speech Transcription
              </span>
              <button
                onClick={() => {
                  setEditText(transcript);
                  setIsEditing(!isEditing);
                }}
                className="text-xs text-primary font-semibold hover:underline flex items-center gap-0.5"
              >
                <span className="material-symbols-outlined text-[14px]">edit</span>
                {isEditing ? 'Cancel' : 'Edit Manually'}
              </button>
            </div>

            {isEditing ? (
              <form onSubmit={handleManualSubmit} className="space-y-2">
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  placeholder="Type command here (e.g., Record sale of 500 rupees)..."
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-primary text-sm text-on-surface focus:outline-none"
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container"
                  >
                    Parse Command
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-3 bg-surface-container-low rounded-lg min-h-[52px] flex flex-col justify-center">
                <p className="font-body-md text-on-surface font-medium leading-snug">
                  {transcript
                    ? `“${transcript}”`
                    : voiceState === 'listening'
                    ? 'Listening for your voice... speak clearly'
                    : 'Tap the microphone to speak, or use manual edit...'}
                </p>
              </div>
            )}

            {/* Quick Status / Help text */}
            {statusMessage && (
              <div
                className={`mt-2 text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 ${
                  voiceState === 'error'
                    ? 'bg-error-container text-on-error-container'
                    : voiceState === 'success'
                    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {voiceState === 'error' ? 'error' : voiceState === 'success' ? 'check_circle' : 'info'}
                </span>
                <span>{statusMessage}</span>
              </div>
            )}
          </div>

          {/* AI Intent Understanding & Parameters Card */}
          {parsedResponse && parsedResponse.status !== 'ERROR' && (
            <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-surface-container-high space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-surface-container">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
                    <span className="material-symbols-outlined text-[18px]">psychology</span>
                  </span>
                  <div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase">
                      Detected Intent
                    </span>
                    <span className="font-label-lg text-label-lg text-on-surface font-bold">
                      {parsedResponse.intent}
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">verified</span>
                  {Math.round(parsedResponse.confidence * 100)}% match
                </span>
              </div>

              {/* Extracted Parameters Grid */}
              <div className="grid grid-cols-2 gap-2">
                {parsedResponse.parameters.amount !== undefined && (
                  <div className="p-2.5 bg-surface-container-low rounded-lg">
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">Amount</span>
                    <span className="font-amount-display text-2xl text-tertiary font-bold">
                      ₹{parsedResponse.parameters.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                {parsedResponse.parameters.customer_name && (
                  <div className="p-2.5 bg-surface-container-low rounded-lg">
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">Customer</span>
                    <span className="font-label-md text-label-md text-on-surface font-bold truncate block">
                      {parsedResponse.parameters.customer_name}
                    </span>
                  </div>
                )}
                {parsedResponse.parameters.product_name && (
                  <div className="p-2.5 bg-surface-container-low rounded-lg">
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">Product</span>
                    <span className="font-label-md text-label-md text-on-surface font-bold truncate block">
                      {parsedResponse.parameters.product_name}
                    </span>
                  </div>
                )}
                {parsedResponse.parameters.quantity !== undefined && (
                  <div className="p-2.5 bg-surface-container-low rounded-lg">
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">Quantity</span>
                    <span className="font-label-md text-label-md text-on-surface font-bold block">
                      {parsedResponse.parameters.quantity} {parsedResponse.parameters.unit || 'units'}
                    </span>
                  </div>
                )}
                {parsedResponse.parameters.category && (
                  <div className="p-2.5 bg-surface-container-low rounded-lg">
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">Category</span>
                    <span className="font-label-md text-label-md text-on-surface font-bold truncate block">
                      {parsedResponse.parameters.category}
                    </span>
                  </div>
                )}
              </div>

              {/* Confirm & Execute CTA */}
              {voiceState === 'confirmation_required' && (
                <div className="pt-2 flex items-center gap-2">
                  <button
                    onClick={() => handleConfirmExecute()}
                    className="flex-1 h-11 rounded-xl bg-tertiary text-on-tertiary font-label-lg font-bold flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-transform"
                  >
                    <span className="material-symbols-outlined text-[20px]">check</span>
                    <span>Confirm & Record Transaction</span>
                  </button>
                  <button
                    onClick={() => handleStartListening()}
                    className="h-11 px-3 rounded-xl bg-surface-container-high text-on-surface-variant font-label-md font-semibold hover:bg-surface-container-highest"
                  >
                    Speak Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Quick Starter Suggestions */}
          <div className="space-y-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase">
              Suggestions (Tap any voice prompt to test)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Record a sale of 500 rupees',
                'Give 200 credit to Ramesh',
                'Sharma paid 300 rupees',
                'Add 10 packets of rice to inventory',
                'Record 30 rupees expense for tea',
                'Tell me today\'s business summary',
              ].map((sample) => (
                <button
                  key={sample}
                  onClick={() => {
                    setTranscript(sample);
                    handleParseTranscript(sample);
                  }}
                  className="px-2.5 py-1 rounded-full bg-primary-fixed/30 hover:bg-primary-fixed/60 text-on-primary-fixed text-xs font-medium transition-colors"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-surface-container-low border-t border-surface-container-high flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px] text-tertiary">lock</span>
            <span>Secure & Encrypted Store Ledger</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-bold text-on-surface-variant hover:bg-surface-container-highest"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
