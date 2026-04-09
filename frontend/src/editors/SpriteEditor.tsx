import { useSpriteStore } from '../stores/spriteStore';
import { SPRITE_PALETTE, SPRITE_SIZE } from '../types';

const PIXEL_CELL_SIZE = 16;

export default function SpriteEditor() {
  const selectedColor = useSpriteStore((s) => s.selectedColor);
  const pixels = useSpriteStore((s) => s.pixels);
  const selectColor = useSpriteStore((s) => s.selectColor);
  const paintPixel = useSpriteStore((s) => s.paintPixel);
  const erasePixel = useSpriteStore((s) => s.erasePixel);
  const clearAllPixels = useSpriteStore((s) => s.clearAllPixels);

  return (
    <div className="flex flex-col flex-1 overflow-hidden" data-testid="sprite-editor">
      {/* Toolbar */}
      <header className="flex items-center gap-3 px-4 py-2 bg-gray-900 border-b border-gray-700">
        <h1 className="text-white text-sm font-bold">스프라이트 에디터</h1>
        <button
          data-testid="clear-all-button"
          onClick={clearAllPixels}
          className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
        >
          전체 초기화
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Color Palette - Left */}
        <aside
          className="w-48 bg-gray-900 p-3 flex flex-col gap-2 overflow-y-auto"
          data-testid="color-palette"
        >
          <h2 className="text-white text-sm font-bold mb-1">색상 팔레트</h2>
          <div className="grid grid-cols-4 gap-1">
            {SPRITE_PALETTE.map((color) => (
              <button
                key={color}
                data-testid={`palette-color-${color.replace('#', '')}`}
                onClick={() => selectColor(color)}
                className="w-8 h-8 rounded-sm cursor-pointer transition-transform hover:scale-110"
                style={{
                  backgroundColor: color,
                  border:
                    selectedColor === color
                      ? '3px solid #facc15'
                      : '2px solid rgba(255,255,255,0.2)',
                }}
              />
            ))}
          </div>
        </aside>

        {/* Pixel Grid - Center */}
        <main className="flex-1 flex items-center justify-center bg-gray-800 overflow-auto">
          <div
            data-testid="pixel-grid"
            className="inline-grid border border-gray-600"
            style={{
              gridTemplateColumns: `repeat(${SPRITE_SIZE}, ${PIXEL_CELL_SIZE}px)`,
              gridTemplateRows: `repeat(${SPRITE_SIZE}, ${PIXEL_CELL_SIZE}px)`,
            }}
          >
            {Array.from({ length: SPRITE_SIZE }, (_, y) =>
              Array.from({ length: SPRITE_SIZE }, (_, x) => {
                const key = `${x},${y}`;
                const pixelColor = pixels[key];

                return (
                  <div
                    key={key}
                    data-testid={`pixel-${x}-${y}`}
                    onClick={() => paintPixel(x, y)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      erasePixel(x, y);
                    }}
                    className="border border-gray-700/30 cursor-crosshair"
                    style={{
                      width: PIXEL_CELL_SIZE,
                      height: PIXEL_CELL_SIZE,
                      backgroundColor: pixelColor ?? 'transparent',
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
