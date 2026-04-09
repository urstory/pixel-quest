import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SpriteEditor from '../../frontend/src/editors/SpriteEditor';
import { useSpriteStore } from '../../frontend/src/stores/spriteStore';
import { SPRITE_PALETTE, SPRITE_SIZE } from '../../frontend/src/types';

function renderEditor() {
  return render(
    <MemoryRouter>
      <SpriteEditor />
    </MemoryRouter>,
  );
}

describe('SpriteEditor', () => {
  beforeEach(() => {
    useSpriteStore.setState({ selectedColor: null, pixels: {} });
  });

  it('스프라이트 에디터가 렌더링된다', () => {
    renderEditor();
    expect(screen.getByTestId('sprite-editor')).toBeDefined();
  });

  it('색상 팔레트가 존재하고 최소 16색이 표시된다', () => {
    renderEditor();
    const palette = screen.getByTestId('color-palette');
    expect(palette).toBeDefined();

    const colorButtons = SPRITE_PALETTE.map((color) =>
      screen.getByTestId(`palette-color-${color.replace('#', '')}`),
    );
    expect(colorButtons.length).toBeGreaterThanOrEqual(16);
  });

  it('32x32 픽셀 그리드가 표시된다', () => {
    renderEditor();
    const grid = screen.getByTestId('pixel-grid');
    expect(grid).toBeDefined();

    const cells = [];
    for (let y = 0; y < SPRITE_SIZE; y++) {
      for (let x = 0; x < SPRITE_SIZE; x++) {
        cells.push(screen.getByTestId(`pixel-${x}-${y}`));
      }
    }
    expect(cells.length).toBe(SPRITE_SIZE * SPRITE_SIZE);
  });

  it('색상 클릭 시 선택 상태 시각적 표시 (테두리 하이라이트)', () => {
    renderEditor();
    const redButton = screen.getByTestId('palette-color-ff0000');

    fireEvent.click(redButton);

    expect(redButton.style.border).toContain('rgb(250, 204, 21)');
  });

  it('그리드 셀 클릭 시 선택된 색상으로 칠해진다', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('palette-color-ff0000'));
    fireEvent.click(screen.getByTestId('pixel-5-5'));

    const pixel = screen.getByTestId('pixel-5-5');
    expect(pixel.style.backgroundColor).not.toBe('transparent');
  });

  it('이미 칠해진 위치에 다시 칠하면 색상이 교체된다', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('palette-color-ff0000'));
    fireEvent.click(screen.getByTestId('pixel-3-3'));

    const firstColor = screen.getByTestId('pixel-3-3').style.backgroundColor;

    fireEvent.click(screen.getByTestId('palette-color-0000ff'));
    fireEvent.click(screen.getByTestId('pixel-3-3'));

    expect(screen.getByTestId('pixel-3-3').style.backgroundColor).not.toBe('transparent');
    expect(screen.getByTestId('pixel-3-3').style.backgroundColor).not.toBe(firstColor);
  });

  it('우클릭으로 픽셀을 지울 수 있다 (투명으로)', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('palette-color-ff0000'));
    fireEvent.click(screen.getByTestId('pixel-5-5'));
    expect(screen.getByTestId('pixel-5-5').style.backgroundColor).not.toBe('transparent');

    fireEvent.contextMenu(screen.getByTestId('pixel-5-5'));
    expect(screen.getByTestId('pixel-5-5').style.backgroundColor).toBe('transparent');
  });

  it('우클릭 시 브라우저 기본 컨텍스트 메뉴가 안 뜬다', () => {
    renderEditor();

    const pixel = screen.getByTestId('pixel-0-0');
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    const prevented = !pixel.dispatchEvent(event);
    expect(prevented).toBe(true);
  });

  it('상단에 전체 초기화 버튼이 있다', () => {
    renderEditor();
    expect(screen.getByTestId('clear-all-button')).toBeDefined();
    expect(screen.getByTestId('clear-all-button').textContent).toBe('전체 초기화');
  });

  it('전체 초기화 클릭 시 모든 픽셀이 제거된다', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('palette-color-ff0000'));
    fireEvent.click(screen.getByTestId('pixel-0-0'));
    fireEvent.click(screen.getByTestId('pixel-1-1'));
    fireEvent.click(screen.getByTestId('pixel-2-2'));

    expect(screen.getByTestId('pixel-0-0').style.backgroundColor).not.toBe('transparent');
    expect(screen.getByTestId('pixel-1-1').style.backgroundColor).not.toBe('transparent');

    fireEvent.click(screen.getByTestId('clear-all-button'));

    expect(screen.getByTestId('pixel-0-0').style.backgroundColor).toBe('transparent');
    expect(screen.getByTestId('pixel-1-1').style.backgroundColor).toBe('transparent');
    expect(screen.getByTestId('pixel-2-2').style.backgroundColor).toBe('transparent');
  });

  it('색상 미선택 시 셀 클릭해도 칠해지지 않는다', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('pixel-0-0'));

    const pixel = screen.getByTestId('pixel-0-0');
    expect(pixel.style.backgroundColor).toBe('transparent');
  });
});
