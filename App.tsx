
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Character, GameState, LevelConfig } from './types';
import { COLORS, TUK_FRANCIS_PARTS } from './constants';
import CharacterSprite from './components/CharacterSprite';
import { getBossComplaint, getWailMessage } from './services/geminiService';

const INITIAL_STATE: GameState = {
  level: 1,
  score: 0,
  status: 'start',
  timeLeft: 30,
  clue: 'Find Tuk Francis and click him!',
  bossHits: 0,
};

const LEVEL_CONFIGS: Record<number, LevelConfig> = {
  1: { count: 15, speed: 0, timeLimit: 30, requiredHits: 1 },
  2: { count: 25, speed: 0.5, timeLimit: 25, requiredHits: 3 },
  3: { count: 40, speed: 1.2, timeLimit: 20, requiredHits: 5 },
  4: { count: 60, speed: 2.0, timeLimit: 15, requiredHits: 8 },
  5: { count: 90, speed: 3.5, timeLimit: 10, requiredHits: 10 },
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [hitId, setHitId] = useState<string | null>(null);
  const [wailText, setWailText] = useState<string>('');
  const timerRef = useRef<any>(null);
  const movementRef = useRef<any>(null);

  const generateLevel = useCallback((level: number) => {
    const config = LEVEL_CONFIGS[Math.min(level, 5)];
    const newChars: Character[] = [];
    
    // Tuk Francis (The Boss)
    newChars.push({
      id: 'boss-1',
      type: 'boss',
      x: 20 + Math.random() * 60,
      y: 20 + Math.random() * 60,
      rotation: 0,
      scale: 1.2,
    });

    // Employees (Decoys)
    for (let i = 0; i < config.count; i++) {
      newChars.push({
        id: `decoy-${i}`,
        type: 'decoy',
        x: Math.random() * 100,
        y: Math.random() * 100,
        rotation: Math.random() * 360,
        scale: 0.7 + Math.random() * 0.3,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }

    setCharacters(newChars.sort(() => Math.random() - 0.5));
    setGameState(prev => ({ 
      ...prev, 
      timeLeft: config.timeLimit,
      status: 'playing',
      bossHits: 0
    }));
    setHitId(null);
  }, []);

  const handleStart = async () => {
    const complaint = await getBossComplaint(1);
    setGameState({ ...INITIAL_STATE, clue: complaint, status: 'playing' });
    generateLevel(1);
  };

  const handleNextLevel = async () => {
    const nextLevel = gameState.level + 1;
    const complaint = await getBossComplaint(nextLevel);
    setGameState(prev => ({
      ...prev,
      level: nextLevel,
      status: 'playing',
      clue: complaint,
      bossHits: 0
    }));
    generateLevel(nextLevel);
  };

  const handleCharClick = async (id: string) => {
    if (gameState.status !== 'playing') return;

    if (id === 'boss-1') {
      const wail = await getWailMessage();
      setWailText(wail);
      setHitId(id);
      
      const nextHits = gameState.bossHits + 1;
      const config = LEVEL_CONFIGS[Math.min(gameState.level, 5)];
      
      setGameState(prev => ({
        ...prev,
        bossHits: nextHits,
        score: prev.score + 50,
      }));

      // If hit enough times, clear level
      if (nextHits >= config.requiredHits) {
        setGameState(prev => ({ ...prev, status: 'hit' }));
      }

      // Reset hit visual after delay
      setTimeout(() => setHitId(null), 500);
    } else {
      // Misclick penalty
      setGameState(prev => ({ 
        ...prev, 
        timeLeft: Math.max(0, prev.timeLeft - 1),
        score: Math.max(0, prev.score - 10)
      }));
    }
  };

  // Boss Movement Effect
  useEffect(() => {
    if (gameState.status === 'playing') {
      const config = LEVEL_CONFIGS[Math.min(gameState.level, 5)];
      if (config.speed > 0) {
        movementRef.current = setInterval(() => {
          setCharacters(prev => prev.map(c => {
            if (c.type === 'boss') {
              const dx = (Math.random() - 0.5) * config.speed * 10;
              const dy = (Math.random() - 0.5) * config.speed * 10;
              return {
                ...c,
                x: Math.max(5, Math.min(95, c.x + dx)),
                y: Math.max(5, Math.min(95, c.y + dy)),
              };
            }
            return c;
          }));
        }, 100);
      }
    }
    return () => clearInterval(movementRef.current);
  }, [gameState.status, gameState.level]);

  useEffect(() => {
    if (gameState.status === 'playing' && gameState.timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setGameState(prev => {
          if (prev.timeLeft <= 1) {
            clearInterval(timerRef.current!);
            return { ...prev, timeLeft: 0, status: 'complete' };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [gameState.status]);

  const progressPercent = Math.min(100, (gameState.bossHits / (LEVEL_CONFIGS[Math.min(gameState.level, 5)].requiredHits)) * 100);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 font-sans bg-slate-900 text-white overflow-hidden">
      {/* HUD */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-4 bg-slate-800 rounded-2xl p-4 shadow-2xl border-2 border-red-500/30">
        <div className="flex flex-col">
          <h1 className="text-2xl font-black text-red-500 tracking-tighter uppercase italic">Hit Tuk Francis!</h1>
          <div className="w-48 h-3 bg-slate-700 rounded-full mt-2 overflow-hidden border border-slate-600">
             <div 
               className="h-full bg-red-500 transition-all duration-300 shadow-[0_0_10px_rgba(239,68,68,0.5)]" 
               style={{ width: `${progressPercent}%` }}
             />
          </div>
          <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase">Boss Annoyance Meter</span>
        </div>
        
        <div className="flex gap-8 items-center">
          <div className="text-center">
            <span className="block text-[10px] font-bold text-slate-500 uppercase">Quarter</span>
            <span className="text-xl font-black text-blue-400">Lvl {gameState.level}</span>
          </div>
          <div className="text-center">
            <span className="block text-[10px] font-bold text-slate-500 uppercase">Profits</span>
            <span className="text-xl font-black text-emerald-400">${gameState.score}</span>
          </div>
          <div className={`text-center transition-colors ${gameState.timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-slate-200'}`}>
            <span className="block text-[10px] font-bold text-slate-500 uppercase">Deadline</span>
            <span className="text-xl font-black">{gameState.timeLeft}s</span>
          </div>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative w-full max-w-4xl aspect-video bg-slate-100 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden border-8 border-slate-800 cursor-pointer">
        {/* Office Background Pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none grid grid-cols-6 gap-8 p-10">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="text-4xl font-black text-slate-900">OFFICE</div>
          ))}
        </div>

        {gameState.status === 'start' && (
          <div className="absolute inset-0 z-50 bg-slate-900/95 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
            <div className="w-40 h-40 mb-6 bg-slate-800 rounded-full p-4 border-4 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.4)] flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <TUK_FRANCIS_PARTS.Suit />
                <TUK_FRANCIS_PARTS.Face />
                <TUK_FRANCIS_PARTS.Hair />
              </svg>
            </div>
            <h2 className="text-6xl font-black mb-4 tracking-tighter text-red-500 italic uppercase">Boss Fight!</h2>
            <p className="text-xl mb-8 max-w-md text-slate-300 font-medium">Tuk Francis is micromanaging again! Click him to make him wail and clear the floor.</p>
            <button 
              onClick={handleStart}
              className="bg-red-600 hover:bg-red-500 text-white font-black px-16 py-5 rounded-full text-3xl shadow-[0_10px_0_rgb(153,27,27)] active:shadow-none active:translate-y-[10px] transition-all uppercase"
            >
              Start Whacking
            </button>
          </div>
        )}

        {(gameState.status === 'playing' || gameState.status === 'hit') && (
          <>
            {characters.map(char => (
              <CharacterSprite 
                key={char.id} 
                character={char} 
                onClick={handleCharClick} 
                isHit={hitId === char.id}
              />
            ))}
          </>
        )}

        {gameState.status === 'hit' && (
          <div className="absolute inset-0 z-50 bg-red-600/30 backdrop-blur-sm flex items-center justify-center">
            <div className="bg-white text-slate-900 rounded-3xl p-10 shadow-2xl text-center border-8 border-red-500 max-w-sm animate-in zoom-in duration-300">
              <h3 className="text-4xl font-black text-red-600 mb-2 uppercase italic">WAILLLL!</h3>
              <p className="italic text-slate-600 mb-8 text-xl font-bold">"{wailText}"</p>
              <button 
                onClick={handleNextLevel}
                className="bg-slate-900 hover:bg-slate-800 text-white font-black px-10 py-4 rounded-full text-2xl shadow-xl transition-transform hover:scale-105"
              >
                Next Dept.
              </button>
            </div>
          </div>
        )}

        {gameState.status === 'complete' && (
          <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
            <h2 className="text-7xl font-black mb-2 tracking-tighter text-red-600">FIRED!</h2>
            <p className="text-2xl mb-10 text-slate-400">The boss finally called HR...</p>
            <div className="bg-slate-800 p-8 rounded-3xl mb-10 border-2 border-slate-700 w-full max-w-sm">
               <p className="text-xs uppercase font-black tracking-widest text-slate-500 mb-1">Severance Package</p>
               <p className="text-6xl font-black text-emerald-400">${gameState.score}</p>
            </div>
            <button 
              onClick={handleStart}
              className="bg-white text-slate-900 hover:bg-slate-100 font-black px-16 py-5 rounded-full text-3xl shadow-xl transition-all uppercase"
            >
              Resume Game
            </button>
          </div>
        )}
      </div>

      {/* Boss Dialogue Banner */}
      <div className="mt-6 w-full max-w-4xl">
        <div className="bg-slate-800 border-2 border-slate-700 rounded-2xl p-5 flex items-center gap-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full -mr-16 -mt-16 pointer-events-none" />
          <div className="w-16 h-16 flex-shrink-0 bg-slate-900 rounded-full border-2 border-red-500 p-1 shadow-lg">
            <svg viewBox="0 0 100 100">
              <TUK_FRANCIS_PARTS.Face isWailing={gameState.status === 'hit'} />
              <TUK_FRANCIS_PARTS.Hair />
            </svg>
          </div>
          <div className="flex-1">
            <span className="block text-[10px] font-black text-red-500 uppercase mb-1 tracking-widest">Tuk Francis (CEO) Says:</span>
            <p className="text-slate-100 font-bold text-lg leading-tight italic">"{gameState.clue}"</p>
          </div>
          <div className="text-right flex flex-col items-end">
             <span className="text-[10px] font-black text-slate-500 uppercase">Hits to clear</span>
             <span className="text-2xl font-black text-red-500">
                {gameState.bossHits} / {LEVEL_CONFIGS[Math.min(gameState.level, 5)].requiredHits}
             </span>
          </div>
        </div>
      </div>
      
      <footer className="mt-8 text-slate-600 text-sm font-bold uppercase tracking-widest">
        Property of Francis Global Corp &copy; 2025
      </footer>
    </div>
  );
};

export default App;
