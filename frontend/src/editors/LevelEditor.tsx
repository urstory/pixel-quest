import { useLevelStore } from '../stores/levelStore';
import { TILE_PALETTE, GRID_COLS, GRID_ROWS } from '../types';

export default function LevelEditor() {
  const selectedTileId = useLevelStore((s) => s.selectedTileId);
  const tiles = useLevelStore((s) => s.tiles);
  const selectTile = useLevelStore((s) => s.selectTile);
  const placeTile = useLevelStore((s) => s.placeTile);
  const removeTile = useLevelStore((s) => s.removeTile);
  const clearAllTiles = useLevelStore((s) => s.clearAllTiles);

  return (
    <div className="flex flex-col h-screen" data-testid="level-editor">
      {/* Toolbar */}
      <header className="flex items-center gap-3 px-4 py-2 bg-gray-900 border-b border-gray-700">
        <h1 className="text-white text-sm font-bold">레벨 에디터</h1>
        <button
          data-testid="clear-all-button"
          onClick={clearAllTiles}
          className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
        >
          전체 초기화
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
      {/* Tile Palette - Left */}
      <aside
        className="w-48 bg-gray-900 p-3 flex flex-col gap-2 overflow-y-auto"
        data-testid="tile-palette"
      >
        <h2 className="text-white text-sm font-bold mb-1">타일 팔레트</h2>
        {TILE_PALETTE.map((tile) => (
          <button
            key={tile.id}
            data-testid={`palette-tile-${tile.id}`}
            onClick={() => selectTile(tile.id)}
            className="flex items-center gap-2 px-2 py-1.5 rounded text-sm text-left transition-colors"
            style={{
              border:
                selectedTileId === tile.id
                  ? '2px solid #facc15'
                  : '2px solid transparent',
              backgroundColor:
                selectedTileId === tile.id
                  ? 'rgba(250, 204, 21, 0.15)'
                  : 'rgba(255,255,255,0.05)',
            }}
          >
            <span
              className="w-6 h-6 rounded-sm flex-shrink-0"
              style={{ backgroundColor: tile.color }}
            />
            <span className="text-gray-200">{tile.name}</span>
          </button>
        ))}
      </aside>

      {/* Canvas Grid - Right */}
      <main className="flex-1 flex items-center justify-center bg-gray-800">
        <div
          data-testid="canvas-grid"
          className="inline-grid border border-gray-600"
          style={{
            gridTemplateColumns: `repeat(${GRID_COLS}, 40px)`,
            gridTemplateRows: `repeat(${GRID_ROWS}, 40px)`,
          }}
        >
          {Array.from({ length: GRID_ROWS }, (_, y) =>
            Array.from({ length: GRID_COLS }, (_, x) => {
              const key = `${x},${y}`;
              const placed = tiles[key];
              const tileDef = placed
                ? TILE_PALETTE.find((t) => t.id === placed.tileId)
                : undefined;

              return (
                <div
                  key={key}
                  data-testid={`cell-${x}-${y}`}
                  onClick={() => placeTile(x, y)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    removeTile(x, y);
                  }}
                  className="border border-gray-700 cursor-pointer hover:border-yellow-400 transition-colors"
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: tileDef ? tileDef.color : 'transparent',
                  }}
                />
              );
            }),
          )}
        </div>
      </main>
      </div>
    </div>
  );
}
