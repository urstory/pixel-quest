import { create } from 'zustand';
import { createGameState, updateGame } from '../engine/GameEngine';
import type { GameState, InputState } from '../engine/GameEngine';

interface GameStoreState {
  isPlaying: boolean;
  gameState: GameState | null;
  input: InputState;
  startGame: (
    tiles: Record<string, { tileId: string; x: number; y: number }>,
    entities: Array<{ entityId: string; x: number; y: number }>,
    gridCols: number,
    gridRows: number,
  ) => void;
  stopGame: () => void;
  setInput: (key: keyof InputState, pressed: boolean) => void;
  tick: (dt: number) => void;
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  isPlaying: false,
  gameState: null,
  input: { left: false, right: false, jump: false },

  startGame: (tiles, entities, gridCols, gridRows) => {
    const gameState = createGameState(tiles, entities, gridCols, gridRows);
    set({
      isPlaying: true,
      gameState,
      input: { left: false, right: false, jump: false },
    });
  },

  stopGame: () => {
    set({
      isPlaying: false,
      gameState: null,
      input: { left: false, right: false, jump: false },
    });
  },

  setInput: (key, pressed) => {
    set((state) => ({
      input: { ...state.input, [key]: pressed },
    }));
  },

  tick: (dt: number) => {
    const { gameState, input } = get();
    if (!gameState) return;
    const newState = updateGame(gameState, dt, input);
    set({ gameState: newState });
  },
}));
