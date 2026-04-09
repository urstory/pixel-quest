import { describe, it, expect, beforeEach } from 'vitest';
import { useSpriteStore } from '../../frontend/src/stores/spriteStore';

describe('spriteStore', () => {
  beforeEach(() => {
    useSpriteStore.setState({ selectedColor: null, pixels: {} });
  });

  it('초기 상태: 선택된 색상 없음, 빈 픽셀맵', () => {
    const state = useSpriteStore.getState();
    expect(state.selectedColor).toBeNull();
    expect(state.pixels).toEqual({});
  });

  it('selectColor: 색상을 선택하면 selectedColor가 변경된다', () => {
    useSpriteStore.getState().selectColor('#ff0000');
    expect(useSpriteStore.getState().selectedColor).toBe('#ff0000');
  });

  it('selectColor: 다른 색상으로 변경할 수 있다', () => {
    useSpriteStore.getState().selectColor('#ff0000');
    useSpriteStore.getState().selectColor('#00ff00');
    expect(useSpriteStore.getState().selectedColor).toBe('#00ff00');
  });

  it('paintPixel: 색상 선택 후 픽셀을 칠할 수 있다', () => {
    useSpriteStore.getState().selectColor('#ff0000');
    useSpriteStore.getState().paintPixel(5, 10);

    expect(useSpriteStore.getState().getPixelAt(5, 10)).toBe('#ff0000');
  });

  it('paintPixel: 선택된 색상이 없으면 칠해지지 않는다', () => {
    useSpriteStore.getState().paintPixel(0, 0);
    expect(useSpriteStore.getState().getPixelAt(0, 0)).toBeUndefined();
  });

  it('paintPixel: 이미 칠해진 위치에 다시 칠하면 색상이 교체된다', () => {
    useSpriteStore.getState().selectColor('#ff0000');
    useSpriteStore.getState().paintPixel(3, 3);

    useSpriteStore.getState().selectColor('#00ff00');
    useSpriteStore.getState().paintPixel(3, 3);

    expect(useSpriteStore.getState().getPixelAt(3, 3)).toBe('#00ff00');
  });

  it('paintPixel: 범위 밖 좌표는 무시된다', () => {
    useSpriteStore.getState().selectColor('#ff0000');
    useSpriteStore.getState().paintPixel(-1, 0);
    useSpriteStore.getState().paintPixel(32, 0);
    useSpriteStore.getState().paintPixel(0, -1);
    useSpriteStore.getState().paintPixel(0, 32);

    expect(Object.keys(useSpriteStore.getState().pixels)).toHaveLength(0);
  });

  it('getPixelAt: 빈 위치는 undefined를 반환한다', () => {
    expect(useSpriteStore.getState().getPixelAt(0, 0)).toBeUndefined();
  });

  it('erasePixel: 칠해진 픽셀을 지울 수 있다', () => {
    useSpriteStore.getState().selectColor('#ff0000');
    useSpriteStore.getState().paintPixel(5, 5);
    expect(useSpriteStore.getState().getPixelAt(5, 5)).toBeDefined();

    useSpriteStore.getState().erasePixel(5, 5);
    expect(useSpriteStore.getState().getPixelAt(5, 5)).toBeUndefined();
  });

  it('erasePixel: 빈 위치를 지워도 오류가 발생하지 않는다', () => {
    useSpriteStore.getState().erasePixel(0, 0);
    expect(useSpriteStore.getState().getPixelAt(0, 0)).toBeUndefined();
  });

  it('erasePixel: 범위 밖 좌표는 무시된다', () => {
    useSpriteStore.getState().selectColor('#ff0000');
    useSpriteStore.getState().paintPixel(0, 0);

    useSpriteStore.getState().erasePixel(-1, 0);
    useSpriteStore.getState().erasePixel(32, 0);
    expect(useSpriteStore.getState().getPixelAt(0, 0)).toBeDefined();
  });

  it('clearAllPixels: 모든 픽셀이 제거된다', () => {
    useSpriteStore.getState().selectColor('#ff0000');
    useSpriteStore.getState().paintPixel(0, 0);
    useSpriteStore.getState().paintPixel(1, 1);
    useSpriteStore.getState().paintPixel(2, 2);
    expect(Object.keys(useSpriteStore.getState().pixels)).toHaveLength(3);

    useSpriteStore.getState().clearAllPixels();
    expect(Object.keys(useSpriteStore.getState().pixels)).toHaveLength(0);
  });

  it('clearAllPixels: 빈 상태에서 호출해도 오류가 발생하지 않는다', () => {
    useSpriteStore.getState().clearAllPixels();
    expect(Object.keys(useSpriteStore.getState().pixels)).toHaveLength(0);
  });

  it('여러 위치에 픽셀을 칠할 수 있다', () => {
    useSpriteStore.getState().selectColor('#ff0000');
    useSpriteStore.getState().paintPixel(0, 0);
    useSpriteStore.getState().paintPixel(1, 0);
    useSpriteStore.getState().selectColor('#00ff00');
    useSpriteStore.getState().paintPixel(2, 0);

    expect(useSpriteStore.getState().getPixelAt(0, 0)).toBe('#ff0000');
    expect(useSpriteStore.getState().getPixelAt(1, 0)).toBe('#ff0000');
    expect(useSpriteStore.getState().getPixelAt(2, 0)).toBe('#00ff00');
  });
});
