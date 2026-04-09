import { useState, useEffect, useCallback, useRef } from 'react';
import { useLevelStore } from '../stores/levelStore';
import { useEntityStore } from '../stores/entityStore';
import { useGameStore } from '../stores/gameStore';
import { TILE_PALETTE, ENTITY_PALETTE, GRID_COLS, GRID_ROWS } from '../types';
import type { PlacedTile, PlacedEntity } from '../types';
import PlayMode from './PlayMode';

interface LevelData {
  tiles: Record<string, PlacedTile>;
  entities: Record<string, PlacedEntity>;
}

type EditorMode = 'tile' | 'entity';

export default function LevelEditor() {
  const [mode, setMode] = useState<EditorMode>('tile');

  const selectedTileId = useLevelStore((s) => s.selectedTileId);
  const tiles = useLevelStore((s) => s.tiles);
  const selectTile = useLevelStore((s) => s.selectTile);
  const placeTile = useLevelStore((s) => s.placeTile);
  const removeTile = useLevelStore((s) => s.removeTile);
  const clearAllTiles = useLevelStore((s) => s.clearAllTiles);

  const selectedEntityType = useEntityStore((s) => s.selectedEntityType);
  const entities = useEntityStore((s) => s.entities);
  const selectedEntityId = useEntityStore((s) => s.selectedEntityId);
  const selectEntityType = useEntityStore((s) => s.selectEntityType);
  const placeEntity = useEntityStore((s) => s.placeEntity);
  const selectEntity = useEntityStore((s) => s.selectEntity);
  const deleteSelectedEntity = useEntityStore((s) => s.deleteSelectedEntity);

  const setTiles = useLevelStore((s) => s.setTiles);
  const setEntities = useEntityStore((s) => s.setEntities);

  const isPlaying = useGameStore((s) => s.isPlaying);
  const startGame = useGameStore((s) => s.startGame);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    const levelData: LevelData = {
      tiles: useLevelStore.getState().tiles,
      entities: useEntityStore.getState().entities,
    };
    const json = JSON.stringify(levelData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'level.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text !== 'string') return;
      const data: LevelData = JSON.parse(text);
      if (data.tiles) {
        setTiles(data.tiles);
      }
      if (data.entities) {
        setEntities(data.entities);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Delete' && selectedEntityId !== null) {
        deleteSelectedEntity();
      }
    },
    [selectedEntityId, deleteSelectedEntity],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handlePlay = () => {
    const entityArray = useEntityStore.getState().getEntitiesArray().map((e) => ({
      entityId: e.entityId,
      x: e.x,
      y: e.y,
    }));
    startGame(tiles, entityArray, GRID_COLS, GRID_ROWS);
  };

  if (isPlaying) {
    return <PlayMode />;
  }

  const handleCellClick = (x: number, y: number) => {
    if (mode === 'tile') {
      placeTile(x, y);
    } else {
      const entityAtPos = useEntityStore.getState().getEntityAt(x, y);
      if (entityAtPos) {
        selectEntity(entityAtPos.instanceId);
      } else {
        placeEntity(x, y);
      }
    }
  };

  const handleCellContextMenu = (e: React.MouseEvent, x: number, y: number) => {
    e.preventDefault();
    if (mode === 'tile') {
      removeTile(x, y);
    }
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden" data-testid="level-editor">
      {/* Toolbar */}
      <header className="flex items-center gap-3 px-4 py-2 bg-gray-900 border-b border-gray-700">
        <h1 className="text-white text-sm font-bold">레벨 에디터</h1>
        <div className="flex gap-1" data-testid="mode-toggle">
          <button
            data-testid="mode-tile"
            onClick={() => setMode('tile')}
            className={`px-3 py-1 text-sm rounded transition-colors ${
              mode === 'tile'
                ? 'bg-yellow-500 text-black font-bold'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            타일 모드
          </button>
          <button
            data-testid="mode-entity"
            onClick={() => setMode('entity')}
            className={`px-3 py-1 text-sm rounded transition-colors ${
              mode === 'entity'
                ? 'bg-yellow-500 text-black font-bold'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            엔티티 모드
          </button>
        </div>
        <button
          data-testid="save-button"
          onClick={handleSave}
          className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
        >
          저장
        </button>
        <button
          data-testid="load-button"
          onClick={() => fileInputRef.current?.click()}
          className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
        >
          불러오기
        </button>
        <input
          ref={fileInputRef}
          data-testid="load-file-input"
          type="file"
          accept=".json"
          onChange={handleLoad}
          className="hidden"
        />
        <button
          data-testid="clear-all-button"
          onClick={clearAllTiles}
          className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
        >
          전체 초기화
        </button>
        <button
          data-testid="play-button"
          onClick={handlePlay}
          className="px-3 py-1 text-sm bg-green-600 hover:bg-green-700 text-white rounded transition-colors ml-auto"
        >
          플레이
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        {mode === 'tile' ? (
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
        ) : (
          <aside
            className="w-48 bg-gray-900 p-3 flex flex-col gap-2 overflow-y-auto"
            data-testid="entity-palette"
          >
            <h2 className="text-white text-sm font-bold mb-1">엔티티 목록</h2>
            {ENTITY_PALETTE.map((entity) => (
              <button
                key={entity.id}
                data-testid={`palette-entity-${entity.id}`}
                onClick={() => selectEntityType(entity.id)}
                className="flex items-center gap-2 px-2 py-1.5 rounded text-sm text-left transition-colors"
                style={{
                  border:
                    selectedEntityType === entity.id
                      ? '2px solid #facc15'
                      : '2px solid transparent',
                  backgroundColor:
                    selectedEntityType === entity.id
                      ? 'rgba(250, 204, 21, 0.15)'
                      : 'rgba(255,255,255,0.05)',
                }}
              >
                <span className="text-lg flex-shrink-0">{entity.icon}</span>
                <span className="text-gray-200">{entity.name}</span>
              </button>
            ))}
          </aside>
        )}

        {/* Canvas Grid */}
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

                const entityHere = Object.values(entities).find(
                  (e) => e.x === x && e.y === y,
                );
                const entityDef = entityHere
                  ? ENTITY_PALETTE.find((ed) => ed.id === entityHere.entityId)
                  : undefined;

                const isEntitySelected =
                  entityHere !== undefined &&
                  entityHere.instanceId === selectedEntityId;

                return (
                  <div
                    key={key}
                    data-testid={`cell-${x}-${y}`}
                    onClick={() => handleCellClick(x, y)}
                    onContextMenu={(e) => handleCellContextMenu(e, x, y)}
                    className="border border-gray-700 cursor-pointer hover:border-yellow-400 transition-colors relative"
                    style={{
                      width: 40,
                      height: 40,
                      backgroundColor: tileDef ? tileDef.color : 'transparent',
                    }}
                  >
                    {entityDef && (
                      <span
                        data-testid={`entity-${entityHere!.instanceId}`}
                        className="absolute inset-0 flex items-center justify-center text-xl select-none"
                        style={{
                          outline: isEntitySelected
                            ? '2px solid #facc15'
                            : 'none',
                          outlineOffset: '-2px',
                        }}
                      >
                        {entityDef.icon}
                      </span>
                    )}
                  </div>
                );
              }),
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
