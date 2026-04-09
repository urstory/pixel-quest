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
export const CELL_SIZE = 40;
export const PLAYER_SIZE = 32;

export interface EntityDefinition {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface PlacedEntity {
  instanceId: string;
  entityId: string;
  x: number;
  y: number;
}

export const ENTITY_PALETTE: EntityDefinition[] = [
  { id: 'slime', name: '슬라임', color: '#22c55e', icon: '👾' },
  { id: 'coin', name: '코인', color: '#eab308', icon: '🪙' },
  { id: 'player_spawn', name: '플레이어 스폰', color: '#3b82f6', icon: '🚩' },
];

export const SPRITE_SIZE = 32;

export const SPRITE_PALETTE: string[] = [
  '#000000', // 검정
  '#ffffff', // 흰색
  '#ff0000', // 빨강
  '#00ff00', // 초록
  '#0000ff', // 파랑
  '#ffff00', // 노랑
  '#ff00ff', // 자홍
  '#00ffff', // 시안
  '#ff8800', // 주황
  '#8800ff', // 보라
  '#88ff00', // 라임
  '#0088ff', // 하늘
  '#ff0088', // 핑크
  '#888888', // 회색
  '#444444', // 짙은 회색
  '#ffcc88', // 살구
];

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
