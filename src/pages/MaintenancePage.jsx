import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const TYPEWRITER_TEXT =
  '🍿 Grab some popcorn! MovieMania is upgrading our servers for a faster, smoother experience.';

export default function MaintenancePage() {
  const [introDone, setIntroDone] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(1800);
  const [typedText, setTypedText] = useState('');
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [popcorns, setPopcorns] = useState([]);
  const [pulsed, setPulsed] = useState(false);
  const totalTime = 1800;
  const charIndexRef = useRef(0);

  useEffect(() => {
    document.title = 'MovieMania | Maintenance Mode';
    const introTimer = setTimeout(() => setIntroDone(true), 4000);
    return () => clearTimeout(introTimer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let timer;
    const type = () => {
      if (charIndexRef.current < TYPEWRITER_TEXT.length) {
        charIndexRef.current += 1;
        setTypedText(TYPEWRITER_TEXT.slice(0, charIndexRef.current));
        timer = setTimeout(type, 50);
      }
    };
    type();
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const generated = Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}vw`,
      duration: `${3 + Math.random() * 5}s`,
      delay: `${Math.random() * 5}s`,
    }));
    setPopcorns(generated);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = ((totalTime - secondsLeft) / totalTime) * 100;

  const handleMouseMove = (e) => {
    const x = (window.innerWidth / 2 - e.pageX) / 25;
    const y = (window.innerHeight / 2 - e.pageY) / 25;
    setTilt({ rotateX: y, rotateY: -x });
  };

  return (
    <div
      className="bg-black text-white min-h-screen flex items-center justify-center relative overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      <style>{`
        .maintenance-glitch {
          position: relative;
          animation: m-flicker 2s infinite;
        }
        @keyframes m-flicker {
          0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% {
            text-shadow: 0 0 10px #e50914, 0 0 20px #e50914;
            opacity: 1;
          }
          20%, 24%, 55% {
            text-shadow: none;
            opacity: 0.4;
          }
        }
        @keyframes m-fall {
          0% { transform: translateY(-50px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
        .m-popcorn {
          position: absolute;
          top: -50px;
          font-size: 24px;
          animation: m-fall linear infinite;
          pointer-events: none;
        }
        @keyframes m-pulseOnce {
          0% { transform: scale(1); }
          50% { transform: scale(1.25); color: #fff; }
          100% { transform: scale(1); }
        }
        .m-pulse-once {
          animation: m-pulseOnce 0.6s ease;
        }
      `}</style>

      {!introDone && (
        <div
          id="intro"
          className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50 transition-opacity duration-1000"
        >
          <h1
            className="text-4xl md:text-6xl font-bold text-red-600 animate-pulse tracking-widest"
            style={{ fontFamily: "'Rowdies', sans-serif" }}
          >
            🎬 MOVIEMANIA
          </h1>
          <p className="text-gray-400 mt-4 text-sm tracking-widest animate-bounce">
            Loading Cinematic Experience...
          </p>
        </div>
      )}

      <video
        autoPlay
        muted
        loop
        playsInline
        className="fixed inset-0 w-full h-full object-cover opacity-20 z-0"
      >
        <source
          src="https://cdn.pixabay.com/vimeo/357872530/movie-film-strip-1920x1080.mp4"
          type="video/mp4"
        />
      </video>

      <div
        className="fixed inset-0 z-0 opacity-30"
        style={{ background: "url('https://www.transparenttextures.com/patterns/stardust.png')" }}
      ></div>

      <div className="fixed inset-0 pointer-events-none z-10">
        {popcorns.map((p) => (
          <div
            key={p.id}
            className="m-popcorn"
            style={{ left: p.left, animationDuration: p.duration, animationDelay: p.delay }}
          >
            🍿
          </div>
        ))}
      </div>

      <main
        className="relative z-20 max-w-xl w-full p-8 text-center rounded-2xl bg-black/70 backdrop-blur-lg border border-red-600/30 shadow-2xl transition-transform duration-200"
        style={{
          opacity: introDone ? 1 : 0,
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        }}
      >
        <div className="mb-6">
          <span
            className="text-3xl md:text-4xl font-bold text-red-600 tracking-wider"
            style={{ fontFamily: "'Rowdies', sans-serif" }}
          >
            🎬 MovieMania
          </span>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold mb-4 maintenance-glitch text-red-500">
          We’ll Be Back Soon!
        </h1>

        <p className="text-gray-300 text-lg mb-6 min-h-[56px]">{typedText}</p>

        <div className="mb-6">
          <p className="text-sm uppercase tracking-widest text-gray-400">
            Estimated Back Online In
          </p>
          <div
            className={`text-3xl md:text-4xl font-bold text-red-500 mt-2 cursor-pointer ${
              pulsed ? 'm-pulse-once' : ''
            }`}
            onClick={() => {
              setPulsed(true);
              setTimeout(() => setPulsed(false), 600);
            }}
          >
            {hours}:{mins}:{secs}
          </div>
        </div>

        <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden mb-6 shadow-inner">
          <div
            className="bg-gradient-to-r from-red-600 via-yellow-500 to-red-600 h-3 transition-all duration-1000"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/contact/"
            className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 font-semibold transition shadow-lg shadow-red-600/30"
          >
            Contact Support
          </Link>
          <a
            href="https://t.me/MovieMania_Html"
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 font-semibold transition border border-gray-600"
          >
            Join Telegram Updates
          </a>
        </div>

        <p className="text-xs text-gray-500 mt-8">© 2025 MovieMania. All Rights Reserved.</p>
      </main>
    </div>
  );
}
