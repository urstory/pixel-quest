import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '../stores/gameStore';
import {
  TILE_PALETTE,
  ENTITY_PALETTE,
  CELL_SIZE,
  PLAYER_SIZE,
  GRID_COLS,
  GRID_ROWS,
} from '../types';

export default function PlayMode() {
  const gameState = useGameStore((s) => s.gameState);
  const stopGame = useGameStore((s) => s.stopGame);
  const setInput = useGameStore((s) => s.setInput);
  const tick = useGameStore((s) => s.tick);
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setInput('left', true);
      if (e.key === 'ArrowRight') setInput('right', true);
      if (e.key === 'ArrowUp') setInput('jump', true);
    },
    [setInput],
  );

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setInput('left', false);
      if (e.key === 'ArrowRight') setInput('right', false);
      if (e.key === 'ArrowUp') setInput('jump', false);
    },
    [setInput],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    lastTimeRef.current = performance.now();
    const loop = (time: number) => {
      const dt = Math.min((time - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = time;
      tick(dt);
      animFrameRef.current = requestAnimationFrame(loop);
    };
    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [handleKeyDown, handleKeyUp, tick]);

  if (!gameState) return null;

  const { player, tiles, entities } = gameState;

  return (
    <div className="flex flex-col h-screen" data-testid="play-mode">
      <header className="flex items-center gap-3 px-4 py-2 bg-gray-900 border-b border-gray-700">
        <h1 className="text-white text-sm font-bold">플레이 모드</h1>
        <button
          data-testid="back-to-editor"
          onClick={stopGame}
          className="px-3 py-1 text-sm bg-gray-600 hover:bg-gray-500 text-white rounded transition-colors"
        >
          에디터로 돌아가기
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center bg-gray-800">
        <div
          data-testid="game-view"
          className="relative border border-gray-600"
          style={{
            width: GRID_COLS * CELL_SIZE,
            height: GRID_ROWS * CELL_SIZE,
          }}
        >
          {/* Tile grid */}
          <div
            className="absolute inset-0 grid"
            style={{
              gridTemplateColumns: `repeat(${GRID_COLS}, ${CELL_SIZE}px)`,
              gridTemplateRows: `repeat(${GRID_ROWS}, ${CELL_SIZE}px)`,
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
                    data-testid={`game-tile-${x}-${y}`}
                    className="border border-gray-700/30"
                    style={{
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      backgroundColor: tileDef ? tileDef.color : 'transparent',
                    }}
                  />
                );
              }),
            )}
          </div>

          {/* Entities */}
          {entities.map((entity, i) => {
            const entityDef = ENTITY_PALETTE.find(
              (ed) => ed.id === entity.entityId,
            );
            if (!entityDef) return null;
            return (
              <div
                key={`entity-${i}`}
                data-testid={`game-entity-${entity.entityId}`}
                className="absolute flex items-center justify-center text-xl select-none"
                style={{
                  left: entity.x * CELL_SIZE,
                  top: entity.y * CELL_SIZE,
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                }}
              >
                {entityDef.icon}
              </div>
            );
          })}

          {/* Player */}
          <div
            data-testid="player"
            className="absolute rounded-sm"
            style={{
              left: player.x,
              top: player.y,
              width: PLAYER_SIZE,
              height: PLAYER_SIZE,
              backgroundColor: '#3b82f6',
              border: '2px solid #60a5fa',
            }}
          />
        </div>
      </main>
    </div>
  );
}
