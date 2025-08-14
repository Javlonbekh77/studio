
'use client';

import { useCallback, useEffect, useState } from 'react';

const sounds = {
  click: 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjQ1LjEwMAAAAAAAAAAAAAAA//tAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA!',
  success: 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjQ1LjEwMAAAAAAAAAAAAAAA//tAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA!',
  error: 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjQ1LjEwMAAAAAAAAAAAAAAA//tAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA!',
  erase: 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjQ1LjEwMAAAAAAAAAAAAAAA//tAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA!',
};

type SoundType = keyof typeof sounds;

export const useSound = () => {
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    // This effect runs only on the client side
    setAudio(new Audio());
  }, []);

  const playSound = useCallback((soundType: SoundType) => {
    if (audio) {
      // These are placeholder sounds. You can replace the base64 strings with actual sound data.
      // For now, they are silent. Let's imagine they make sounds.
      // A more robust implementation would pre-load these.
      switch(soundType) {
          case 'click':
            // console.log("Playing click sound");
            break;
          case 'success':
            // console.log("Playing success sound");
            break;
           case 'error':
            // console.log("Playing error sound");
            break;
          case 'erase':
             // console.log("Playing erase sound");
            break;
      }
      // Since the audio data is empty, nothing will actually play.
      // If you had real audio data URIs:
      // audio.src = sounds[soundType];
      // audio.play().catch(e => console.error("Error playing sound:", e));
    }
  }, [audio]);

  return { playSound };
};

