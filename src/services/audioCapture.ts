import type { AudioSource } from '../types/session';

export type AudioTracks = Record<AudioSource, MediaStreamTrack>;

export interface AudioCapture {
  tracks: AudioTracks;
  stop: () => void;
}

export async function captureAudio(): Promise<AudioCapture> {
  // Screen capture goes first because Chrome requires a recent click for it.
  const display = await navigator.mediaDevices.getDisplayMedia({
    video: true,
    audio: { suppressLocalAudioPlayback: false },
    systemAudio: 'include',
  } as DisplayMediaStreamOptions);
  const stopDisplay = () => display.getTracks().forEach((track) => track.stop());

  const [system] = display.getAudioTracks();
  if (!system) {
    stopDisplay();
    throw new Error('No llegó el audio de la Mac: elige "Pantalla completa" y activa compartir audio.');
  }

  try {
    const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
    const [mic] = microphone.getAudioTracks();
    return {
      tracks: { mic, system },
      stop: () => {
        stopDisplay();
        mic.stop();
      },
    };
  } catch (error) {
    stopDisplay();
    throw error;
  }
}
