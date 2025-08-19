
'use client';

import { useCallback } from 'react';

// Base64 encoded WAV sounds
const sounds = {
  click: 'data:audio/wav;base64,UklGRlgAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhHAAAADxZfXx9fH18fXx9fH18fXx9fH18fXz8/Pz9/f39/f39/f39/Pz8+vr6+fn5+fj4+Pj4+Pf39/b29vX19fT09PPz8/Ly8vHx8fDw8O/v7+7u7u3t7ezs7Ovr6+rq6unp6ejo6Ofn5+Xl5ePj4+Li4uHh4eDg4N/f397e3t3d3dzc3NvbysoK',
  success: 'data:audio/wav;base64,UklGRlIAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhWAAAAAgAGN4e/v/6//7/AgAFAAkADgAUABwAIwAqADIAOABCAEwAVQBeAGgAcwCEAI8AmQCmAKwAsgC/AMgA0QDUANUA1gDaAN0A4wDrAPMA+wD/AAMA//779ff18vHw7+3s6+rp5uXl4uHh3tnZ2NbW1dTU09PT0dHRz8/Py8vLxcXFwcHBv7+/urq6srKyq6urpqampaWlo6Ojh4eHf39/fHx8dHR0c3NzcnJybm5ua2trZmZmYmJiXV1dWFhYUlJSUFBQT09PTExMS0tLR0dHQUFBQEBAOzs7NDQ0MjIyMDAwLi4uLCwsKCgoJiYmISEhGRkZDw8PAgICAQEBAP//+fn59fX18fHx7e3t6urq5OTk4ODg3Nzc2dnZ1dXV0tLSz8/PycnJwcHBvb29t7e3srKyq6urpqampaWloqKih4eHg4ODfX19dHR0c3NzcnJybm5ua2trZmZmY2NjXV1dWFhYUlJSUFBQT09PTExMS0tLSEhIRkZGPz8/PDw8NTU1MzMzMjIyLi4uLCwsKCgoJiYmIiIiGRkZExMTAgICAQEBAP7+/vj4+Pb29vLy8u7u7uXl5eDg4Nra2tbW1dTU09PT0dHRz8/PycnJwsLCvb29t7e3srKyq6urpqampaWloqKih4eHg4ODfX19dHR0c3NzcnJybm5ua2trZmZmY2NjXV1dWFhYUlJSUFBQT09PTExMS0tLSEhIRkZGPz8/PDw8NTU1NDQ0MjIyLi4uLCwsKCgoJiYmIiIiHR0dExMTAwQEBAICAgEA/v7+9/f39vb28vLy7u7u5eXl4eHh29vb2dnZ1dXV0tLS0NDQz8/PycnJwsLCvb29t7e3srKyq6urpqampaWloqKih4eHg4ODfX19dHR0c3NzcnJybm5ua2trZmZmY2NjXV1dWFhYUlJSUFBQT09PTExMS0tLSEhIRkZGPz8/PDw8NTU1NDQ0MjIyMC4uLCwsKCgoJiYmIiIiHR0dExMTBAQEAgICAQDAwMD///8A',
  error: 'data:audio/wav;base64,UklGRlQAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhQAAAAAgAAP////957qTsJOfk46Pf2NfS0M/LyMfCuLSxq6eooZ+dnZqYl5aUk5GQjo2MiYeGg4J+fn17enp4d3Z1c3JxcW9tbmxramloZ2VjYmFgX15dXVxbWldUUVFPTUxMSUdFRENCQUA/PDs6OTg3NjU0MzIxLy8uLSsqJyYkIyEgHx4dHBsaGRgWFRQTENDCwsLAwICA/v7+AAAAAA==',
  erase: 'data:audio/wav;base64,UklGRkAAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhQAAAAAgA6+vr6urq6enp6Ojo5+fn5eXl5OTk4+Pj4uLi4ODg39/f3t7e3d3d3Nzc29vb2tra2dnZ2NjY1tZW1dXV1NPT09LR0dHQUFBQWVlaV1dXU1NTS0tLRUVFQ0NDQUFBADw7Ojs6OTg4Nzc2NjU1NDMzMjIxMDAvLyssKicmJSQjISAfHh0cGxoZGBYVFBMQ0MLCwsDAgID+/v4AAAAA',
};

type SoundType = keyof typeof sounds;

export const useSound = () => {
  const playSound = useCallback((soundType: SoundType) => {
    // Create a new Audio object for each playback.
    // This prevents the "interrupted by a new load request" error
    // when sounds are played in quick succession.
    if (typeof window !== 'undefined') {
      const audio = new Audio(sounds[soundType]);
      audio.play().catch(e => {
        // Log playback errors, but don't crash the app.
        // This can happen if the user hasn't interacted with the page yet.
        console.error(`Error playing sound "${soundType}":`, e);
      });
    }
  }, []);

  return { playSound };
};
