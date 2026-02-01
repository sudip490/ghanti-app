
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell as BellIcon, Settings, Info, Sparkles, Volume2, VolumeX, Mic } from 'lucide-react';
import Ghanti from './components/Ghanti';
import { playBellSound, generateGhantiVoice, playVoiceBuffer } from './services/audioService';

const App: React.FC = () => {
  const [isRinging, setIsRinging] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ringCount, setRingCount] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  
  // Both enabled by default
  const [bellEnabled, setBellEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const voiceBufferRef = useRef<AudioBuffer | null>(null);

  // Initialize Audio Context and pre-fetch Gemini Voice
  useEffect(() => {
    const initAudio = async () => {
      if (!audioContextRef.current) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioContextRef.current = new AudioContextClass();
      }
      
      const buffer = await generateGhantiVoice(audioContextRef.current);
      if (buffer) {
        voiceBufferRef.current = buffer;
      }
    };

    initAudio();
  }, []);

  const handleRing = useCallback(() => {
    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
    }

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    // PHASE 1: Voice Blessing (Nepali phrase)
    if (!isMuted && voiceEnabled && voiceBufferRef.current) {
      setIsSpeaking(true);
      playVoiceBuffer(audioContextRef.current, voiceBufferRef.current);
      
      // Calculate delay based on voice buffer duration
      // Most TTS clips for this phrase will be around 1.2 to 1.8 seconds
      const voiceDelay = (voiceBufferRef.current.duration * 1000) - 100; // slight overlap for flow

      setTimeout(() => {
        setIsSpeaking(false);
        triggerBellStrike();
      }, voiceDelay);
    } else {
      // If voice is disabled or not loaded, just ring the bell immediately
      triggerBellStrike();
    }
  }, [isMuted, vibrationEnabled, voiceEnabled, bellEnabled]);

  const triggerBellStrike = () => {
    if (!audioContextRef.current) return;

    setIsRinging(true);
    setRingCount(prev => prev + 1);
    
    if (!isMuted && bellEnabled) {
      playBellSound(audioContextRef.current);
    }

    if (vibrationEnabled && 'vibrate' in navigator) {
      navigator.vibrate(50);
    }

    // Animation reset timing
    setTimeout(() => setIsRinging(false), 600);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#1a1614] overflow-hidden flex flex-col items-center justify-center select-none cursor-default">
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-amber-900/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-900/10 blur-[100px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')] opacity-20" />
      </div>

      {/* Header UI */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20"
      >
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-center justify-center">
            <BellIcon className={`text-amber-500 w-6 h-6 ${isSpeaking ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <h1 className="text-amber-100 font-cinzel font-bold text-xl tracking-wider uppercase">Nepal Ghanti</h1>
            <p className="text-amber-500/60 text-[10px] uppercase tracking-[0.2em]">Sequential Experience</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-amber-200"
          >
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-amber-200"
          >
            <Settings size={20} />
          </button>
        </div>
      </motion.header>

      {/* Main Interactive Area */}
      <main className="relative z-10 flex flex-col items-center justify-center gap-12">
        <div className="text-center mb-4 min-h-[40px]">
          <AnimatePresence mode='wait'>
            {isSpeaking ? (
              <motion.p
                key="speaking"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-amber-200 font-cinzel text-xl italic"
              >
                "ल, आयो है घण्टी!"
              </motion.p>
            ) : (
              <motion.p 
                key={ringCount}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-amber-400 font-cinzel text-lg font-medium opacity-60"
              >
                Sanskara Count: {ringCount}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          {/* Visual indicator for speaking phase */}
          {isSpeaking && (
            <motion.div 
              layoutId="aura"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 0.4 }}
              className="absolute inset-0 bg-amber-500/10 blur-2xl rounded-full"
            />
          )}
          <Ghanti isRinging={isRinging} onRing={handleRing} />
        </div>

        <div className="flex flex-col items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={isSpeaking || isRinging}
            onClick={handleRing}
            className={`px-8 py-4 bg-gradient-to-r from-amber-600 to-amber-400 text-stone-900 rounded-full font-bold shadow-xl shadow-amber-900/30 flex items-center gap-3 group transition-all ${isSpeaking || isRinging ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
          >
            <Mic className={`w-5 h-5 group-hover:scale-110 transition-transform ${isSpeaking ? 'animate-bounce' : ''}`} />
            <span className="text-lg tracking-wider font-bold">ल, आयो है घण्टी!</span>
          </motion.button>
          <p className="text-amber-200/40 text-[10px] uppercase tracking-widest text-center">
            Tap for Voice & Sound Sequence
          </p>
        </div>
      </main>

      {/* Footer UI */}
      <motion.footer 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute bottom-8 left-0 w-full flex justify-center z-20"
      >
        <div className="px-6 py-2 bg-white/5 border border-white/10 rounded-full text-amber-100/40 text-[10px] tracking-widest flex items-center gap-2">
          <Info size={12} />
          GEMINI NEPALI VOICE + TING-TING SYNERGY
        </div>
      </motion.footer>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-stone-900 border border-amber-900/30 w-full max-w-md p-8 rounded-2xl"
            >
              <h2 className="text-2xl font-cinzel text-amber-400 mb-6">Experience Settings</h2>
              
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Mic className="text-amber-200" />
                    <div>
                      <p className="text-stone-200 font-medium">Nepali Blessing</p>
                      <p className="text-stone-500 text-xs italic">Voice plays FIRST</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setVoiceEnabled(!voiceEnabled)}
                    className={`w-12 h-6 rounded-full relative transition-colors ${voiceEnabled ? 'bg-amber-600' : 'bg-stone-700'}`}
                  >
                    <motion.div 
                      animate={{ x: voiceEnabled ? 24 : 4 }}
                      className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-md" 
                    />
                  </button>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Volume2 className="text-amber-200" />
                    <div>
                      <p className="text-stone-200 font-medium">Ting-Ting Sound</p>
                      <p className="text-stone-500 text-xs italic">Bell plays AFTER voice</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setBellEnabled(!bellEnabled)}
                    className={`w-12 h-6 rounded-full relative transition-colors ${bellEnabled ? 'bg-amber-600' : 'bg-stone-700'}`}
                  >
                    <motion.div 
                      animate={{ x: bellEnabled ? 24 : 4 }}
                      className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-md" 
                    />
                  </button>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <BellIcon className="text-amber-200" />
                    <div>
                      <p className="text-stone-200 font-medium">Haptic Feedback</p>
                      <p className="text-stone-500 text-xs italic">Vibrate device on ring</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setVibrationEnabled(!vibrationEnabled)}
                    className={`w-12 h-6 rounded-full relative transition-colors ${vibrationEnabled ? 'bg-amber-600' : 'bg-stone-700'}`}
                  >
                    <motion.div 
                      animate={{ x: vibrationEnabled ? 24 : 4 }}
                      className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-md" 
                    />
                  </button>
                </div>
              </div>

              <button 
                onClick={() => setShowSettings(false)}
                className="w-full mt-10 py-3 bg-amber-900/20 hover:bg-amber-900/30 text-amber-400 border border-amber-900/30 rounded-xl transition-all font-bold"
              >
                BACK TO CALM
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
