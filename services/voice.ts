import * as Speech from 'expo-speech';

export const speak = (text: string) => {
  Speech.speak(text, {
    language: 'en-US',
    pitch: 0.8, // Lower pitch for a more "Raavan" like voice?
    rate: 0.9,
  });
};

export const stopSpeaking = () => {
  Speech.stop();
};
