import { NavLink } from 'react-router-dom';

export default function Navbar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1 text-sm rounded transition-colors ${
      isActive
        ? 'bg-yellow-500 text-black font-bold'
        : 'text-gray-300 hover:bg-gray-700'
    }`;

  return (
    <nav data-testid="navbar" className="flex items-center gap-3 px-4 py-2 bg-gray-900 border-b border-gray-700">
      <NavLink to="/" end className={linkClass}>
        Pixel Quest
      </NavLink>
      <NavLink to="/editor" className={linkClass}>
        레벨 에디터
      </NavLink>
      <NavLink to="/sprite" className={linkClass}>
        스프라이트 에디터
      </NavLink>
    </nav>
  );
}
