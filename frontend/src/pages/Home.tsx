import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div data-testid="home-page" className="flex flex-col items-center justify-center flex-1 bg-gray-800 text-white gap-8">
      <h1 className="text-4xl font-bold">Pixel Quest</h1>
      <p className="text-gray-400">2D 플랫포머 게임 에디터</p>
      <div className="flex gap-4">
        <Link
          to="/editor"
          data-testid="link-level-editor"
          className="px-6 py-3 bg-yellow-500 text-black font-bold rounded hover:bg-yellow-400 transition-colors"
        >
          레벨 에디터
        </Link>
        <Link
          to="/sprite"
          data-testid="link-sprite-editor"
          className="px-6 py-3 bg-yellow-500 text-black font-bold rounded hover:bg-yellow-400 transition-colors"
        >
          스프라이트 에디터
        </Link>
      </div>
    </div>
  );
}
