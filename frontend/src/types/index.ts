export interface TileDefinition {
  id: string;
  name: string;
  color: string;
  symbol: string;
}

export interface PlacedTile {
  tileId: string;
  x: number;
  y: number;
}

export const GRID_COLS = 16;
export const GRID_ROWS = 12;

export const TILE_PALETTE: TileDefinition[] = [
  { id: 'grass', name: '잔디', color: '#4ade80', symbol: '░' },
  { id: 'dirt', name: '흙', color: '#a3744f', symbol: '▒' },
  { id: 'stone', name: '돌', color: '#9ca3af', symbol: '▓' },
  { id: 'brick', name: '벽돌', color: '#dc2626', symbol: '▧' },
  { id: 'wood', name: '나무', color: '#d97706', symbol: '▤' },
  { id: 'water', name: '물', color: '#3b82f6', symbol: '~' },
  { id: 'lava', name: '용암', color: '#f97316', symbol: '▩' },
  { id: 'sand', name: '모래', color: '#fbbf24', symbol: '░' },
  { id: 'ice', name: '얼음', color: '#a5f3fc', symbol: '▦' },
  { id: 'metal', name: '금속', color: '#6b7280', symbol: '▣' },
];
