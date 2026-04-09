import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Home from '../../frontend/src/pages/Home';

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

describe('Home', () => {
  it('홈 페이지가 렌더링된다', () => {
    renderHome();
    expect(screen.getByTestId('home-page')).toBeDefined();
  });

  it('레벨 에디터 링크가 있고 /editor 를 가리킨다', () => {
    renderHome();
    const link = screen.getByTestId('link-level-editor');
    expect(link.textContent).toBe('레벨 에디터');
    expect(link.getAttribute('href')).toBe('/editor');
  });

  it('스프라이트 에디터 링크가 있고 /sprite 를 가리킨다', () => {
    renderHome();
    const link = screen.getByTestId('link-sprite-editor');
    expect(link.textContent).toBe('스프라이트 에디터');
    expect(link.getAttribute('href')).toBe('/sprite');
  });
});
