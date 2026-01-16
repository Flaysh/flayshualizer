import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black">
      <div className="text-center space-y-8">
        <h1 className="text-6xl font-bold tracking-wider text-cyan">
          FLAYSH<span className="text-white">ualizer</span>
        </h1>

        <p className="text-gray-400 text-lg max-w-md mx-auto">
          Audio-reactive visualizer with TouchDesigner-style aesthetics
        </p>

        <div className="pt-8">
          <Link
            href="/viz"
            className="inline-block px-12 py-4 bg-cyan text-black font-bold text-xl tracking-wide hover:bg-cyan-glow transition-colors duration-200 shadow-lg shadow-cyan/50"
          >
            LAUNCH VISUALIZER
          </Link>
        </div>

        <div className="pt-12 text-gray-600 text-sm space-y-1">
          <p>Built with Next.js 15 + Three.js + WebGL2</p>
          <p>Optimized for Chrome</p>
        </div>
      </div>
    </main>
  );
}
