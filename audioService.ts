
import { GoogleGenAI, Modality } from "@google/genai";

/**
 * Decodes base64 string to Uint8Array
 */
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Decodes raw PCM data to AudioBuffer
 */
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Generates a high-quality Nepali "ल, आयो है घण्टी!" vocal clip using Gemini TTS
 * Refined prompt for better phonetic accuracy of "घण्टी"
 */
export const generateGhantiVoice = async (audioCtx: AudioContext): Promise<AudioBuffer | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ 
        parts: [{ 
          text: "Say clearly in a natural Nepali accent: 'ल, आयो है घण्टी!'. Ensure the word 'घण्टी' (Ghanti) starts with a strong aspirated 'Gha' sound and ends with a soft dental 'ti'. Speak with a warm, joyful, and resonant tone." 
        }] 
      }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Puck' }, 
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const bytes = decodeBase64(base64Audio);
      return await decodeAudioData(bytes, audioCtx, 24000, 1);
    }
    return null;
  } catch (error) {
    console.error("Failed to generate voice:", error);
    return null;
  }
};

/**
 * Synthesizes a 'Ting-Ting' bell sound using Web Audio API
 */
export const playBellSound = (ctx: AudioContext) => {
  const playStrike = (timeOffset: number, frequency: number, volume: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime + timeOffset);
    
    gain.gain.setValueAtTime(0, ctx.currentTime + timeOffset);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + timeOffset + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + timeOffset + 1.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + timeOffset);
    osc.stop(ctx.currentTime + timeOffset + 1.6);
  };

  playStrike(0, 1200, 0.4);
  playStrike(0, 1587, 0.2);
  playStrike(0, 2070, 0.1);
  playStrike(0, 440, 0.1);

  playStrike(0.12, 1200, 0.2);
  playStrike(0.12, 1587, 0.1);
};

/**
 * Plays the pre-loaded vocal buffer with increased GAIN (Loud)
 */
export const playVoiceBuffer = (ctx: AudioContext, buffer: AudioBuffer) => {
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  
  source.buffer = buffer;
  // Set gain to full volume
  gain.gain.setValueAtTime(1.0, ctx.currentTime);
  
  source.connect(gain);
  gain.connect(ctx.destination);
  source.start();
};
