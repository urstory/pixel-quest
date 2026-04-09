import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../../frontend/src/components/Navbar';

function renderNavbar(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Navbar />
    </MemoryRouter>,
  );
}

describe('Navbar', () => {
  it('네비게이션 바가 렌더링된다', () => {
    renderNavbar();
    expect(screen.getByTestId('navbar')).toBeDefined();
  });

  it('홈, 레벨 에디터, 스프라이트 에디터 링크가 있다', () => {
    renderNavbar();
    expect(screen.getByText('Pixel Quest')).toBeDefined();
    expect(screen.getByText('레벨 에디터')).toBeDefined();
    expect(screen.getByText('스프라이트 에디터')).toBeDefined();
  });

  it('각 링크가 올바른 경로를 가리킨다', () => {
    renderNavbar();
    const homeLink = screen.getByText('Pixel Quest').closest('a');
    const editorLink = screen.getByText('레벨 에디터').closest('a');
    const spriteLink = screen.getByText('스프라이트 에디터').closest('a');

    expect(homeLink?.getAttribute('href')).toBe('/');
    expect(editorLink?.getAttribute('href')).toBe('/editor');
    expect(spriteLink?.getAttribute('href')).toBe('/sprite');
  });

  it('현재 경로의 링크가 활성 스타일을 가진다', () => {
    renderNavbar('/editor');
    const editorLink = screen.getByText('레벨 에디터');
    expect(editorLink.className).toContain('bg-yellow-500');
  });
});
