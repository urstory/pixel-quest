import { create } from 'zustand';
import type { PlacedTile } from '../types';
import { GRID_COLS, GRID_ROWS } from '../types';

interface LevelState {
  selectedTileId: string | null;
  tiles: Record<string, PlacedTile>;
  selectTile: (tileId: string) => void;
  placeTile: (x: number, y: number) => void;
  getTileAt: (x: number, y: number) => PlacedTile | undefined;
}

function tileKey(x: number, y: number): string {
  return `${x},${y}`;
}

export const useLevelStore = create<LevelState>((set, get) => ({
  selectedTileId: null,
  tiles: {},

  selectTile: (tileId: string) => {
    set({ selectedTileId: tileId });
  },

  placeTile: (x: number, y: number) => {
    const { selectedTileId } = get();
    if (selectedTileId === null) return;
    if (x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS) return;

    const key = tileKey(x, y);
    set((state) => ({
      tiles: {
        ...state.tiles,
        [key]: { tileId: selectedTileId, x, y },
      },
    }));
  },

  getTileAt: (x: number, y: number) => {
    return get().tiles[tileKey(x, y)];
  },
}));
