import { create } from 'zustand';
import { SPRITE_SIZE } from '../types';

interface SpriteState {
  selectedColor: string | null;
  pixels: Record<string, string>;
  selectColor: (color: string) => void;
  paintPixel: (x: number, y: number) => void;
  erasePixel: (x: number, y: number) => void;
  clearAllPixels: () => void;
  getPixelAt: (x: number, y: number) => string | undefined;
}

function pixelKey(x: number, y: number): string {
  return `${x},${y}`;
}

function isInBounds(x: number, y: number): boolean {
  return x >= 0 && x < SPRITE_SIZE && y >= 0 && y < SPRITE_SIZE;
}

export const useSpriteStore = create<SpriteState>((set, get) => ({
  selectedColor: null,
  pixels: {},

  selectColor: (color: string) => {
    set({ selectedColor: color });
  },

  paintPixel: (x: number, y: number) => {
    const { selectedColor } = get();
    if (selectedColor === null) return;
    if (!isInBounds(x, y)) return;

    const key = pixelKey(x, y);
    set((state) => ({
      pixels: {
        ...state.pixels,
        [key]: selectedColor,
      },
    }));
  },

  erasePixel: (x: number, y: number) => {
    if (!isInBounds(x, y)) return;
    const key = pixelKey(x, y);
    set((state) => {
      const { [key]: _, ...rest } = state.pixels;
      return { pixels: rest };
    });
  },

  clearAllPixels: () => {
    set({ pixels: {} });
  },

  getPixelAt: (x: number, y: number) => {
    return get().pixels[pixelKey(x, y)];
  },
}));
