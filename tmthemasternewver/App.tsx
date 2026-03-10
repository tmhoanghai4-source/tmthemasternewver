
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AIMode, Language, Message, Attachment, GroundingSource, Chat, Folder, Theme } from './types';
import { UI_TRANSLATIONS } from './constants';
import { sendMessageStream, translateMessage, clearChatMemory } from './geminiService';
import MarkdownRenderer from './components/MarkdownRenderer';
import MatrixRain from './components/MatrixRain';
import { NuclearFallout, NukeStage } from './components/NuclearFallout';


const Scanlines: React.FC = () => <div className="scanlines" />;

const SpaceDust: React.FC = () => {
  const particles = React.useMemo(() => {
    return [...Array(20)].map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 3 + 1}px`,
      duration: `${Math.random() * 10 + 10}s`,
      delay: `${Math.random() * 5}s`,
    }));
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map(p => (
        <div 
          key={p.id}
          className="absolute bg-white/20 rounded-full blur-[1px]"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animation: `float ${p.duration} linear infinite`,
            animationDelay: p.delay,
          }}
        />
      ))}
      <style>{`
        @keyframes float {
          0% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
          20% { opacity: 0.5; }
          80% { opacity: 0.5; }
          100% { transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

const GalaxyBackground: React.FC<{ scrollOffset: number, isWarping: boolean, isBlackHoleActive: boolean, isShrinking: boolean, accretionIntensity: number, supernovaTrigger: number, isThinking: boolean, isAssistantResponding: boolean }> = ({ scrollOffset, isWarping, isBlackHoleActive, isShrinking, accretionIntensity, supernovaTrigger, isThinking, isAssistantResponding }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [mouseVelocity, setMouseVelocity] = useState(0);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const [shootingStars, setShootingStars] = useState<{id: number, left: string, top: string, delay: string}[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<{x: number, y: number, vx: number, vy: number, life: number, maxLife: number, size: number, color: string}[]>([]);
  
  const stars = React.useMemo(() => {
    return [...Array(100)].map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 2 + 1,
      delay: Math.random() * 5,
      depth: Math.random() * 0.5 + 0.1, // Parallax depth
      brightness: Math.random() * 0.7 + 0.3
    }));
  }, []);

  useEffect(() => {
    let lastTime = Date.now();
    let animationFrameId: number;
    let isMouseMoving = false;
    let mouseTimeout: NodeJS.Timeout;

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      const dt = now - lastTime;
      if (dt > 0) {
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;
        const velocity = Math.sqrt(dx * dx + dy * dy) / dt;
        setMouseVelocity(velocity);
      }
      
      // Add particle to trail
      if (Math.random() > 0.3) {
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 1,
          maxLife: Math.random() * 0.5 + 0.5,
          size: Math.random() * 2 + 1,
          color: Math.random() > 0.5 ? '#a855f7' : '#06b6d4'
        });
      }

      setMousePos({ x: e.clientX, y: e.clientY });
      lastMousePos.current = { x: e.clientX, y: e.clientY };
      lastTime = now;
      isMouseMoving = true;
      
      clearTimeout(mouseTimeout);
      mouseTimeout = setTimeout(() => {
        isMouseMoving = false;
        setMouseVelocity(0);
      }, 100);
    };
    
    // Canvas animation loop
    const renderCanvas = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          // Update and draw particles
          for (let i = particlesRef.current.length - 1; i >= 0; i--) {
            const p = particlesRef.current[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.02;
            
            if (p.life <= 0) {
              particlesRef.current.splice(i, 1);
            } else {
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fillStyle = p.color;
              ctx.globalAlpha = p.life / p.maxLife;
              ctx.fill();
            }
          }
          ctx.globalAlpha = 1;
        }
      }
      animationFrameId = requestAnimationFrame(renderCanvas);
    };
    
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);
    handleResize();
    renderCanvas();
    
    // Improved Shooting Stars
    const starInterval = setInterval(() => {
      if (Math.random() > 0.6) {
        const id = Date.now();
        setShootingStars(prev => [...prev.slice(-5), {
          id,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 50}%`,
          delay: `0s`
        }]);
      }
    }, 1500);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      clearInterval(starInterval);
      clearTimeout(mouseTimeout);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Constellation logic: find stars near mouse
  const nearbyStars = React.useMemo(() => {
    if (mouseVelocity > 0.5) return [];
    
    return stars
      .map(s => {
        const x = (s.left / 100) * window.innerWidth;
        const y = (s.top / 100) * window.innerHeight;
        const dx = x - mousePos.x;
        const dy = y - mousePos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        return { ...s, dist, x, y };
      })
      .filter(s => s.dist < 150)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 8);
  }, [mousePos, mouseVelocity, stars]);

  const [isSupernova, setIsSupernova] = useState(false);

  useEffect(() => {
    if (supernovaTrigger > 0) {
      setIsSupernova(true);
      setTimeout(() => setIsSupernova(false), 6000); // Supernova lasts 6 seconds
    }
  }, [supernovaTrigger]);

  // Nebula color based on AI state
  const nebulaColors = isThinking 
    ? 'radial-gradient(circle at 20% 30%, rgba(239, 68, 68, 0.2) 0%, transparent 60%), radial-gradient(circle at 80% 70%, rgba(245, 158, 11, 0.2) 0%, transparent 60%)'
    : 'radial-gradient(circle at 20% 30%, rgba(124, 58, 237, 0.15) 0%, transparent 60%), radial-gradient(circle at 80% 70%, rgba(37, 99, 235, 0.15) 0%, transparent 60%)';

  return (
    <div className={`fixed inset-0 pointer-events-none z-[-1] overflow-hidden bg-[#010103]`}>
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 pointer-events-none z-10"
      />
      {/* Dynamic Nebula */}
      <div 
        className={`nebula ${isThinking ? 'animate-nebula-pulse' : ''}`}
        style={{ 
          background: nebulaColors,
          transition: 'background 1s ease-in-out'
        }}
      />

      {/* Supernova Afterglow */}
      <div 
        className={`absolute inset-0 transition-opacity duration-[5000ms] ease-out pointer-events-none ${isSupernova ? 'opacity-100' : 'opacity-0'}`}
        style={{
          background: 'radial-gradient(circle at center, rgba(139, 92, 246, 0.3) 0%, rgba(124, 58, 237, 0.1) 40%, transparent 80%)',
          zIndex: 5
        }}
      />
      
      {/* Stars with Parallax */}
      {stars.map(star => (
        <div 
          key={star.id}
          className={`star ${isWarping ? 'star-warp' : ''} ${isSupernova ? 'supernova-star' : ''}`}
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            opacity: star.brightness,
            // Parallax formula: move opposite to mouse, scaled by depth
            transform: isWarping 
              ? 'none' 
              : `translate(${(mousePos.x - window.innerWidth / 2) * star.depth * 0.1}px, ${(mousePos.y - window.innerHeight / 2) * star.depth * 0.1}px)`
          }}
        />
      ))}

      {/* Shooting Stars */}
      {shootingStars.map(star => (
        <div 
          key={star.id}
          className="shooting-star"
          style={{
            left: star.left,
            top: star.top,
            animationDelay: star.delay
          }}
        />
      ))}
      
      {/* Constellation Lines */}
      {nearbyStars.length > 1 && nearbyStars.map((s1, i) => {
        const s2 = nearbyStars[i + 1];
        if (!s2) return null;
        const dx = s2.x - s1.x;
        const dy = s2.y - s1.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        
        return (
          <div 
            key={`line-${i}`}
            className="constellation-line"
            style={{
              left: s1.x,
              top: s1.y,
              width: dist,
              transform: `rotate(${angle}deg)`,
              opacity: (1 - s1.dist / 150) * 0.4
            }}
          />
        );
      })}

      {/* Cosmic Dust Particles (now drawn on canvas) */}
      <style>{`
          @keyframes shake {
            0% { transform: translate(1px, 1px) rotate(0deg); }
            10% { transform: translate(-1px, -2px) rotate(-1deg); }
            20% { transform: translate(-3px, 0px) rotate(1deg); }
            30% { transform: translate(3px, 2px) rotate(0deg); }
            40% { transform: translate(1px, -1px) rotate(1deg); }
            50% { transform: translate(-1px, 2px) rotate(-1deg); }
            60% { transform: translate(-3px, 1px) rotate(0deg); }
            70% { transform: translate(3px, 1px) rotate(-1deg); }
            80% { transform: translate(-1px, -1px) rotate(1deg); }
            90% { transform: translate(1px, 2px) rotate(0deg); }
            100% { transform: translate(1px, -2px) rotate(-1deg); }
          }
          @keyframes super-shake {
            0% { transform: translate(0,0) rotate(0deg); }
            25% { transform: translate(-10px, -10px) rotate(-5deg); }
            50% { transform: translate(10px, 10px) rotate(5deg); }
            75% { transform: translate(-10px, 10px) rotate(-5deg); }
            100% { transform: translate(0,0) rotate(0deg); }
          }
          .shake { animation: shake 0.5s; }
          .super-shake { animation: super-shake 0.2s infinite; }
          .white-flash { animation: flash 0.2s ease-out; }
          @keyframes flash { 0% { opacity: 1; } 100% { opacity: 0; } }
          .gravitational-lensing { filter: blur(2px) contrast(1.2); }
          .warp-effect { transform: scale(0.95) skew(2deg, 2deg); }
        `}</style>
    </div>
  );
};

const AudioVisualizer: React.FC<{ isActive: boolean }> = ({ isActive }) => {
  if (!isActive) return null;
  return (
    <div className="flex items-end gap-0.5 h-4 mb-2 px-2">
      {[...Array(12)].map((_, i) => (
        <div 
          key={i} 
          className="w-1 bg-gradient-to-t from-blue-500 to-purple-500 rounded-full animate-visualizer"
          style={{ 
            height: `${Math.random() * 100}%`,
            animationDelay: `${i * 0.1}s`
          }}
        />
      ))}
    </div>
  );
};

const RadioactiveBackground: React.FC = () => {
  const particles = React.useMemo(() => {
    return [...Array(40)].map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      dx: (Math.random() - 0.5) * 200 + 'px',
      dy: (Math.random() - 0.5) * 200 + 'px',
      duration: (Math.random() * 10 + 10) + 's',
      delay: Math.random() * 10 + 's',
      size: Math.random() * 4 + 2
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[-1]">
      <div className="absolute inset-0 bg-[#050a05]" />
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#00ff00 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      <div className="scanline" />
      <div className="nuclear-symbol-bg">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12C20,14.07 19.21,15.96 17.92,17.38L13,12.46V7H11V12.46L6.08,17.38C4.79,15.96 4,14.07 4,12A8,8 0 0,1 12,4M12,13A1,1 0 0,0 11,14A1,1 0 0,0 12,15A1,1 0 0,0 13,14A1,1 0 0,0 12,13Z" /></svg>
      </div>
      {particles.map(p => (
        <div 
          key={p.id}
          className="radiation-particle"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            '--dx': p.dx,
            '--dy': p.dy,
            '--duration': p.duration,
            animationDelay: p.delay
          } as any}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-900/5 to-green-900/20" />
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 2px, 3px 100%' }} />
    </div>
  );
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [mode, setMode] = useState<AIMode>(AIMode.CHAT);
  const [language, setLanguage] = useState<Language>(Language.VIETNAMESE); 
  const [input, setInput] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const getModeStyles = (mode: AIMode) => {
    switch (mode) {
      case AIMode.CODE:
        return {
          glow: 'from-emerald-500 via-green-500 to-teal-500',
          border: 'border-emerald-500/30',
          bg: 'bg-emerald-500/5',
          icon: '💻',
          label: 'Code Mode',
          animationClass: 'mode-code-scanline',
          bubble: 'border-emerald-500/20 shadow-emerald-500/5',
          aiIcon: 'bg-emerald-600'
        };
      case AIMode.MATH:
        return {
          glow: 'from-blue-400 via-cyan-400 to-sky-400',
          border: 'border-blue-400/30',
          bg: 'bg-blue-400/5',
          icon: '🔢',
          label: 'Math Mode',
          animationClass: 'mode-math-bg',
          bubble: 'border-blue-400/20 shadow-blue-400/5',
          aiIcon: 'bg-blue-600'
        };
      case AIMode.TRADING:
        return {
          glow: 'from-amber-400 via-yellow-400 to-orange-400',
          border: 'border-amber-400/30',
          bg: 'bg-amber-400/5',
          icon: '📈',
          label: 'Trading Mode',
          animationClass: 'animate-pulse',
          bubble: 'border-amber-400/20 shadow-amber-400/5',
          aiIcon: 'bg-amber-600'
        };
      case AIMode.RESEARCH:
        return {
          glow: 'from-purple-400 via-indigo-400 to-violet-400',
          border: 'border-purple-400/30',
          bg: 'bg-purple-400/5',
          icon: '📚',
          label: 'Research Mode',
          animationClass: 'opacity-20',
          bubble: 'border-purple-400/20 shadow-purple-400/5',
          aiIcon: 'bg-purple-600'
        };
      case AIMode.DEEP:
        return {
          glow: 'from-fuchsia-500 via-pink-500 to-rose-500',
          border: 'border-fuchsia-500/30',
          bg: 'bg-fuchsia-500/5',
          icon: '🧠',
          label: 'Deep Analysis',
          animationClass: 'mode-deep-pulse',
          bubble: 'border-fuchsia-500/20 shadow-fuchsia-500/5',
          aiIcon: 'bg-fuchsia-600'
        };
      case AIMode.FAST:
        return {
          glow: 'from-orange-500 via-red-500 to-yellow-500',
          border: 'border-orange-500/30',
          bg: 'bg-orange-500/5',
          icon: '⚡',
          label: 'Fast Mode',
          animationClass: 'mode-fast-lines',
          bubble: 'border-orange-500/20 shadow-orange-500/5',
          aiIcon: 'bg-orange-600'
        };
      case AIMode.CREATIVE:
        return {
          glow: 'from-pink-400 via-purple-400 to-indigo-400',
          border: 'border-pink-400/30',
          bg: 'bg-pink-400/5',
          icon: '🎨',
          label: 'Creative Mode',
          animationClass: 'mode-creative-sparkle',
          bubble: 'border-pink-400/20 shadow-pink-400/5',
          aiIcon: 'bg-pink-600'
        };
      default:
        return {
          glow: 'from-blue-600 via-indigo-600 to-purple-600',
          border: 'border-white/10',
          bg: 'bg-white/5',
          icon: '💬',
          label: 'Chat Mode',
          animationClass: '',
          bubble: 'border-white/5 shadow-black/20',
          aiIcon: 'bg-gradient-to-br from-blue-600 to-indigo-700'
        };
    }
  };

  const modeStyles = getModeStyles(mode);
  const [isAssistantResponding, setIsAssistantResponding] = useState(false);
  const [isModeMenuOpen, setIsModeMenuOpen] = useState(false);
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [theme, setTheme] = useState<Theme>(Theme.DARK);
  const [isPromptBuilderActive, setIsPromptBuilderActive] = useState(false);
  const [isEcoMode, setIsEcoMode] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [isMatrixMode, setIsMatrixMode] = useState(false);
  const [isModeChanging, setIsModeChanging] = useState(false);
  const [particles, setParticles] = useState<{id: number, left: number}[]>([]);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [isMatrixFading, setIsMatrixFading] = useState(false);
  const [isCyberpunkDeleting, setIsCyberpunkDeleting] = useState(false);
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);
  const [chargeProgress, setChargeProgress] = useState(0);
  const [isCharging, setIsCharging] = useState(false);
  const chargeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [ripples, setRipples] = useState<{id: number, x: number, y: number}[]>([]);
  const [matrixDrops, setMatrixDrops] = useState<{id: number, x: number, y: number, char: string}[]>([]);
  const [binaryTitle, setBinaryTitle] = useState('');
  const [isExploding, setIsExploding] = useState(false);
  const [isNuking, setIsNuking] = useState(false);
  const [nukeStage, setNukeStage] = useState<NukeStage>('idle');
  const [isUiHidden, setIsUiHidden] = useState(false);
  const [nukeCenter, setNukeCenter] = useState<{ x: number; y: number } | undefined>(undefined);
  const chatBarRef = useRef<HTMLDivElement>(null);
  const [isAmbientSoundOn, setIsAmbientSoundOn] = useState(false);
  const ambientAudioRef = useRef<HTMLAudioElement | null>(null);
  
  // Chat Bar Effects
  const [typingParticles, setTypingParticles] = useState<{id: number, x: number, y: number, char: string, color: string}[]>([]);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [isSending, setIsSending] = useState(false);
  const [wpm, setWpm] = useState(0);
  const [lastKeystroke, setLastKeystroke] = useState(0);
  const [chatMousePos, setChatMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setIsModeChanging(true);
    const timer = setTimeout(() => setIsModeChanging(false), 800);
    return () => clearTimeout(timer);
  }, [mode]);

  useEffect(() => {
    if (theme === Theme.GALAXY && isAmbientSoundOn) {
      if (!ambientAudioRef.current) {
        ambientAudioRef.current = new Audio('https://assets.mixkit.co/music/preview/mixkit-deep-space-97.mp3');
        ambientAudioRef.current.loop = true;
        ambientAudioRef.current.volume = 0.3;
      }
      ambientAudioRef.current.play().catch(e => console.log("Audio play blocked", e));
    } else {
      if (ambientAudioRef.current) {
        ambientAudioRef.current.pause();
      }
    }
    return () => {
      if (ambientAudioRef.current) {
        ambientAudioRef.current.pause();
      }
    };
  }, [theme, isAmbientSoundOn]);
  const [matrixTrigger, setMatrixTrigger] = useState(0);
  const [mouseTrail, setMouseTrail] = useState<{id: number, x: number, y: number, color: string}[]>([]);
  const [keyFlash, setKeyFlash] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (theme === Theme.CYBERPUNK) {
      const handleMouseMove = (e: MouseEvent) => {
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
        const newTrail = {
          id: Date.now(),
          x: e.clientX,
          y: e.clientY,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
        setMouseTrail(prev => [...prev.slice(-15), newTrail]);
        setTimeout(() => {
          setMouseTrail(prev => prev.filter(t => t.id !== newTrail.id));
        }, 800);
      };
      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
    }
  }, [theme]);

  useEffect(() => {
    if (isThinking) {
      let p = 0;
      const interval = setInterval(() => {
        p += Math.random() * 5;
        if (p >= 100) p = 0;
        setProgress(p);
      }, 200);
      return () => clearInterval(interval);
    } else {
      setProgress(0);
    }
  }, [isThinking]);

  useEffect(() => {
    if (theme === Theme.MATRIX) {
      setMatrixTrigger(prev => prev + 1);
    }
  }, [theme]);

  useEffect(() => {
    let audio: HTMLAudioElement | null = null;
    if (isThinking && theme === Theme.MATRIX) {
      audio = new Audio('https://www.soundjay.com/communication/digital-beeps-05.mp3');
      audio.loop = true;
      audio.volume = 0.05;
      audio.play().catch(() => {});
    }
    return () => {
      if (audio) {
        audio.pause();
        audio = null;
      }
    };
  }, [isThinking, theme]);
  const [rpd, setRpd] = useState<{ count30: number; count25: number; lastReset: string }>(() => {
    const saved = localStorage.getItem('tm_rpd_v2');
    if (saved) {
      const parsed = JSON.parse(saved);
      const today = new Date().toLocaleDateString();
      if (parsed.lastReset === today) return parsed;
    }
    return { count30: 0, count25: 0, lastReset: new Date().toLocaleDateString() };
  });
  const [rpm, setRpm] = useState<{ count30: number; count25: number; lastMinute: number }>({ count30: 0, count25: 0, lastMinute: Math.floor(Date.now() / 60000) });
  const [currentModel, setCurrentModel] = useState<'gemini-2.5-flash'>('gemini-2.5-flash');
  const [promptBuilder, setPromptBuilder] = useState({
    role: '',
    context: '',
    task: '',
    constraints: '',
    format: ''
  });
  
  const [isIntroActive, setIsIntroActive] = useState(true);
  const [introText, setIntroText] = useState('');
  const [isUpdatesModalOpen, setIsUpdatesModalOpen] = useState(false);
  const [votes, setVotes] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('tm_votes_v2');
    return saved ? JSON.parse(saved) : {};
  });

  const [chats, setChats] = useState<Chat[]>([]);
  const [folders, setFolders] = useState<Folder[]>(() => {
    const saved = localStorage.getItem('tm_folders_v2');
    return saved ? JSON.parse(saved) : [
      { id: 'work', name: 'Công việc', color: '#3b82f6' },
      { id: 'study', name: 'Học tập', color: '#10b981' },
      { id: 'personal', name: 'Cá nhân', color: '#f59e0b' }
    ];
  });
  const [isWarping, setIsWarping] = useState(false);
  const [isBlackHoleActive, setIsBlackHoleActive] = useState(false);
  const [isSucking, setIsSucking] = useState(false);
  const [isShrinking, setIsShrinking] = useState(false);
  const [accretionIntensity, setAccretionIntensity] = useState(0);
  const [supernovaTrigger, setSupernovaTrigger] = useState(0);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [scrollOffset, setScrollOffset] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const t = UI_TRANSLATIONS[language];

  useEffect(() => {
    const fullText = "TheMaster";
    let i = 0;
    const interval = setInterval(() => {
      setIntroText(fullText.slice(0, i + 1));
      i++;
      if (i >= fullText.length) {
        clearInterval(interval);
        setTimeout(() => setIsIntroActive(false), 800);
      }
    }, 80);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem('tm_votes_v2', JSON.stringify(votes));
  }, [votes]);

  useEffect(() => {
    localStorage.setItem('tm_rpd_v2', JSON.stringify(rpd));
  }, [rpd]);

  useEffect(() => {
    localStorage.setItem('tm_folders_v2', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('tm_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    
    // Remove all theme classes first
    document.documentElement.classList.remove('dark', 'light', 'matrix', 'cyberpunk', 'galaxy');
    
    // Add current theme class
    switch (theme) {
      case Theme.DARK:
        document.documentElement.classList.add('dark');
        break;
      case Theme.LIGHT:
        document.documentElement.classList.add('light');
        break;
      case Theme.MATRIX:
        document.documentElement.classList.add('matrix', 'dark'); // Matrix inherits dark mode base
        break;
      case Theme.CYBERPUNK:
        document.documentElement.classList.add('cyberpunk', 'dark'); // Cyberpunk inherits dark mode base
        break;
      case Theme.GALAXY:
        document.documentElement.classList.add('galaxy', 'dark'); // Galaxy inherits dark mode base
        break;
      default:
        document.documentElement.classList.add('dark');
    }
  }, [theme]);

  // Countdown Timer Effect
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setMessages(prev => {
        let changed = false;
        const newMessages = prev.map(msg => {
          if (msg.countdownEnd && msg.countdownEnd > now) {
            const secondsLeft = Math.ceil((msg.countdownEnd - now) / 1000);
            const hours = Math.floor(secondsLeft / 3600);
            const minutes = Math.floor((secondsLeft % 3600) / 60);
            const seconds = secondsLeft % 60;
            
            let timeStr = '';
            if (hours > 0) timeStr = `${hours} giờ ${minutes} phút`;
            else if (minutes > 0) timeStr = `${minutes} phút ${seconds} giây`;
            else timeStr = `${seconds} giây`;

            const newContent = msg.content.replace(/vui lòng chờ ".*?"/gi, `vui lòng chờ "${timeStr}"`);
            if (newContent !== msg.content) {
              changed = true;
              return { ...msg, content: newContent };
            }
          }
          return msg;
        });
        return changed ? newMessages : prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeChatId && messages.length > 0) {
      setChats(prev => prev.map(c => {
        if (c.id === activeChatId) {
          const firstUserMsg = messages.find(m => m.role === 'user');
          const title = (c.title === 'Cuộc trò chuyện mới' || !c.title) && firstUserMsg
            ? firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? '...' : '')
            : c.title;
          return { ...c, messages, title, lastTimestamp: Date.now() };
        }
        return c;
      }));
    }
  }, [messages, activeChatId]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const now = Date.now();
    
    // WPM Calculation
    if (lastKeystroke > 0) {
      const diff = now - lastKeystroke;
      if (diff < 2000) { // Only count if typing within 2s
        const currentWpm = 60000 / diff;
        setWpm(prev => (prev * 0.8) + (currentWpm * 0.2));
      }
    }
    setLastKeystroke(now);

    // Mechanical Keyboard Sound
    const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-single-key-press-in-a-laptop-2541.mp3');
    audio.volume = 0.1;
    audio.play().catch(() => {});

    // Matrix Rain Drop on Backspace
    if (input.length > value.length) {
      const deletedChar = input[input.length - 1];
      const newParticle = {
        id: Date.now(),
        x: (chatBarRef.current?.getBoundingClientRect().left || 0) + (input.length * 8),
        y: (chatBarRef.current?.getBoundingClientRect().top || 0),
        char: deletedChar,
        color: theme === Theme.MATRIX ? '#00ff00' : '#3b82f6'
      };
      setTypingParticles(prev => [...prev, newParticle]);
      setTimeout(() => {
        setTypingParticles(prev => prev.filter(p => p.id !== newParticle.id));
      }, 1000);
    }

    if (value.length <= 2065) {
      setInput(value);
      
      // Ghost Text Suggestion
      if (value.length > 0) {
        const commonPrompts = [
          'how to build a website',
          'what is the meaning of life',
          'tell me a joke',
          'write a poem about space',
          'explain quantum physics',
          'how to code in typescript',
          'what is the weather today',
          'create a react component',
          'tóm tắt nội dung này',
          'dịch sang tiếng việt',
          'giải thích đoạn mã này',
          'viết một bài thơ về tình yêu',
          'cách nấu món phở bò',
          'lịch sử việt nam tóm tắt',
          'thời tiết hôm nay thế nào',
          'kể một câu chuyện cười',
          'viết code python cơ bản',
          'hướng dẫn học lập trình',
          'những địa điểm du lịch đẹp',
          'công thức làm bánh mì'
        ];
        const match = commonPrompts.find(p => p.toLowerCase().startsWith(value.toLowerCase()) && p.length > value.length);
        if (match) {
          setSuggestion(match.slice(value.length));
        } else {
          setSuggestion('');
        }
      } else {
        setSuggestion('');
      }
    }
    
    // Key Flash Effect
    if (theme === Theme.CYBERPUNK) {
      setKeyFlash(true);
      setTimeout(() => setKeyFlash(false), 100);
    }

    // Typing Sound for RGB
    if (theme === Theme.CYBERPUNK) {
      const audio = new Audio('https://www.soundjay.com/button/button-16.mp3');
      audio.volume = 0.1;
      audio.play().catch(() => {});
    }

    // Particle Effect
    if (Math.random() > 0.7) {
      const newParticle = { id: Date.now(), left: Math.random() * 100 };
      setParticles(prev => [...prev.slice(-10), newParticle]);
      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== newParticle.id));
      }, 1000);
    }
  };

  const getMagicChips = () => {
    const text = input.toLowerCase();
    const chips = [];
    if (text.includes('code') || text.includes('lập trình') || text.includes('python') || text.includes('js')) {
      chips.push({ label: '💻 Chế độ Code', action: () => setMode(AIMode.CODE), color: 'text-blue-400 bg-blue-500/10' });
    }
    if (text.includes('ảnh') || text.includes('vẽ') || text.includes('image') || text.includes('tranh')) {
      chips.push({ label: '🎨 Chế độ Sáng tạo', action: () => setMode(AIMode.CREATIVE), color: 'text-purple-400 bg-purple-500/10' });
    }
    if (text.includes('tính') || text.includes('toán') || text.includes('math') || text.includes('giải')) {
      chips.push({ label: '🧮 Chế độ Toán', action: () => setMode(AIMode.MATH), color: 'text-emerald-400 bg-emerald-500/10' });
    }
    if (text.includes('dịch') || text.includes('translate')) {
      chips.push({ label: '🌍 Dịch thuật', action: () => setPromptBuilder({...promptBuilder, task: 'Dịch văn bản sau sang tiếng Việt/Anh...'}), color: 'text-orange-400 bg-orange-500/10' });
    }
    return chips;
  };

  const magicChips = getMagicChips();

  const triggerNuke = (x?: number, y?: number) => {
    setNukeCenter(x && y ? { x, y } : undefined);
    setNukeStage('missile');
    setTimeout(() => {
      setNukeStage('flash');
      setIsUiHidden(true);
    }, 1500);
    setTimeout(() => {
      setNukeStage('explosion');
      setInput(''); // Clear chat bar text when nuke explodes
    }, 1700);
    setTimeout(() => setNukeStage('emp-blackout'), 3000);
    setTimeout(() => setNukeStage('aftermath'), 5000);
    
    // Reset after 5 seconds of explosion
    setTimeout(() => {
      setNukeStage('idle');
      // Particles take 2s to fade out from idle in NuclearFallout component
      setTimeout(() => setIsUiHidden(false), 2000);
    }, 8000); 
  };

  const handleClear = () => {
    // PIXEL theme: nuclear explosion
    if (theme === Theme.PIXEL) {
      if (chatBarRef.current) {
        const rect = chatBarRef.current.getBoundingClientRect();
        triggerNuke(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
      return;
    }

    // GALAXY theme: slow appearance, suck, shrink, then explode
    if (theme === Theme.GALAXY) {
      setIsBlackHoleActive(true);
      // Wait for appearance (0.5s)
      setTimeout(() => {
        setIsSucking(true); // Trigger shaking
        // Wait for sucking (4s)
        setTimeout(() => {
          setIsSucking(false);
          setIsBlackHoleActive(false);
          setInput('');
          
          // Shrink phase
          setIsShrinking(true);
          
          setTimeout(() => {
            setIsShrinking(false);
            setIsExploding(true);
            
            // Trigger supernova effect
            setSupernovaTrigger(prev => prev + 1);
            
            setTimeout(() => {
              setIsExploding(false);
              setAccretionIntensity(0);
            }, 1000); // Explode duration
            
          }, 2000); // Shrink duration (matches 2s animation)
          
        }, 4000);
      }, 500);
      return;
    }

    // MATRIX theme: transform to 0/1, fade out, then clear
    if (theme === Theme.MATRIX) {
      const originalText = input;
      let currentText = originalText.split('');
      setIsMatrixFading(true);
      
      const interval = setInterval(() => {
        let changed = false;
        // Scramble multiple characters at once for a high-speed digital effect
        for (let i = 0; i < Math.max(2, Math.floor(currentText.length / 3)); i++) {
          const index = Math.floor(Math.random() * currentText.length);
          if (currentText[index] !== '0' && currentText[index] !== '1') {
            currentText[index] = Math.random() > 0.5 ? '0' : '1';
            changed = true;
          }
        }
        
        setInput(currentText.join(''));
        
        if (!changed || currentText.every(char => char === '0' || char === '1')) {
          clearInterval(interval);
          setTimeout(() => {
            setInput('');
            setIsMatrixFading(false);
          }, 300);
        }
      }, 30);
      return;
    }

    // CYBERPUNK theme: Glitch & Corrupt deletion
    if (theme === Theme.CYBERPUNK) {
      setIsCyberpunkDeleting(true);
      let currentText = input.split('');
      const specialChars = '!<>-_/[]{}—=+*^?#'.split('');
      
      const interval = setInterval(() => {
        currentText = currentText.map(char => {
          if (Math.random() > 0.8) return ''; // 20% chance to remove
          if (Math.random() > 0.5) return specialChars[Math.floor(Math.random() * specialChars.length)]; // 50% chance to replace
          return char;
        }).filter(Boolean); // Remove empty strings
        
        setInput(currentText.join(''));
        
        if (currentText.length === 0) {
          clearInterval(interval);
          setInput('');
          setIsCyberpunkDeleting(false);
        }
      }, 50);
      return;
    }

    // Binary transformation and gradual disappearance for other themes
    const originalText = input;
    let currentText = originalText.split('').map(() => Math.random() > 0.5 ? '0' : '1').join('');
    setInput(currentText);

    const interval = 50; // 0.05s per char
    const timer = setInterval(() => {
      currentText = currentText.slice(0, -1);
      setInput(currentText);
      
      if (currentText.length === 0) {
        clearInterval(timer);
        setInput('');
      }
    }, interval);
  };

  const handleLanguageChange = async (newLang: Language) => {
    setLanguage(newLang);
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === 'assistant' && !isThinking) {
      setIsThinking(true);
      try {
        const translatedContent = await translateMessage(lastMessage.content, newLang);
        setMessages(prev => prev.map(m => 
          m.id === lastMessage.id ? { ...m, content: translatedContent } : m
        ));
      } catch (err) {
        console.error("Trans error");
      } finally {
        setIsThinking(false);
      }
    }
  };

  const evaluateMathLocally = (expr: string): string | null => {
    const cleanExpr = expr.toLowerCase().trim();
    
    // 1. Local Time/Date Handling
    const localeMap: Record<Language, string> = {
      [Language.ENGLISH]: 'en-US',
      [Language.SPANISH]: 'es-ES',
      [Language.FRENCH]: 'fr-FR',
      [Language.GERMAN]: 'de-DE',
      [Language.CHINESE]: 'zh-CN',
      [Language.JAPANESE]: 'ja-JP',
      [Language.VIETNAMESE]: 'vi-VN'
    };
    const currentLocale = localeMap[language] || 'en-US';

    if (cleanExpr.includes('mấy giờ') || cleanExpr.includes('giờ hiện tại') || cleanExpr.includes('time') || cleanExpr.includes('hour')) {
      return new Date().toLocaleTimeString(currentLocale);
    }
    if (cleanExpr.includes('ngày mấy') || cleanExpr.includes('hôm nay là ngày') || cleanExpr.includes('date') || cleanExpr.includes('today')) {
      return new Date().toLocaleDateString(currentLocale);
    }

    // 2. Enhanced Math Evaluation
    // Support basic operators and common Math functions
    const mathRegex = /^[0-9+\-*/().\s,^]|(sin|cos|tan|sqrt|log|pow|pi|e)+$/;
    if (!mathRegex.test(cleanExpr)) return null;
    
    // Check if it's likely a math expression (contains numbers and operators/functions)
    if (!/[0-9]/.test(cleanExpr) || (!/[+\-*/^()]/.test(cleanExpr) && !/(sin|cos|tan|sqrt|log|pow|pi|e)/.test(cleanExpr))) return null;

    try {
      // Prepare expression for JS Math object
      let jsExpr = cleanExpr
        .replace(/pi/g, 'Math.PI')
        .replace(/e/g, 'Math.E')
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/log\(/g, 'Math.log(')
        .replace(/pow\(/g, 'Math.pow(')
        .replace(/\^/g, '**');

      const result = new Function(`return ${jsExpr}`)();
      if (typeof result === 'number' && isFinite(result)) {
        return result.toLocaleString(currentLocale);
      }
    } catch (e) {
      return null;
    }
    return null;
  };

  const activeChat = chats.find(c => c.id === activeChatId);
  const currentMessages = activeChat ? activeChat.messages : messages;

  const createNewChat = (folderId?: string) => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: 'Cuộc trò chuyện mới',
      messages: [],
      folderId,
      mode,
      language,
      lastTimestamp: Date.now()
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setMessages([]);
    clearChatMemory();
  };

  const selectChat = (chatId: string) => {
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      setActiveChatId(chatId);
      setMessages(chat.messages);
      setMode(chat.mode);
      setLanguage(chat.language);
      // Rebuild memory from history
      clearChatMemory();
      // In a real app we'd push all messages to brain, but ShadowBrain is simple
    }
  };

  const deleteChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (theme === Theme.MATRIX) {
      const chat = chats.find(c => c.id === chatId);
      if (chat) {
        setDeletingChatId(chatId);
        let iterations = 0;
        const totalChars = chat.title.length;
        
        const interval = setInterval(() => {
          setBinaryTitle(chat.title.split('').map((char, index) => {
            if (index < iterations) {
              return Math.random() > 0.5 ? '0' : '1';
            }
            return char;
          }).join(''));
          iterations += 1;
          
          if (iterations > totalChars + 5) {
            clearInterval(interval);
            setIsMatrixFading(true);
            setTimeout(() => {
              setChats(prev => prev.filter(c => c.id !== chatId));
              setActiveChatId(prev => {
                if (prev === chatId) {
                  setMessages([]);
                  return null;
                }
                return prev;
              });
              setDeletingChatId(null);
              setIsMatrixFading(false);
            }, 600);
          }
        }, 30);
      }
    } else if (theme === Theme.CYBERPUNK) {
      const chat = chats.find(c => c.id === chatId);
      if (chat) {
        setDeletingChatId(chatId);
        let currentText = chat.title.split('');
        
        const interval = setInterval(() => {
          currentText = currentText.filter(() => Math.random() > 0.15);
          
          setBinaryTitle(currentText.join(''));
          
          if (currentText.length === 0) {
            clearInterval(interval);
            setChats(prev => prev.filter(c => c.id !== chatId));
            setActiveChatId(prev => {
              if (prev === chatId) {
                setMessages([]);
                return null;
              }
              return prev;
            });
            setDeletingChatId(null);
          }
        }, 30);
      }
    } else {
      setChats(prev => prev.filter(c => c.id !== chatId));
      setActiveChatId(prev => {
        if (prev === chatId) {
          setMessages([]);
          return null;
        }
        return prev;
      });
    }
  };

  const moveChatToFolder = (chatId: string, folderId: string | undefined) => {
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, folderId } : c));
  };

  const renameChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const chat = chats.find(c => c.id === chatId);
    const newTitle = prompt(t.renameChatPrompt, chat?.title);
    if (newTitle) {
      setChats(prev => prev.map(c => c.id === chatId ? { ...c, title: newTitle } : c));
    }
  };

  const renameFolder = (folderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const folder = folders.find(f => f.id === folderId);
    const newName = prompt(t.renameFolderPrompt, folder?.name);
    if (newName) {
      setFolders(prev => prev.map(f => f.id === folderId ? { ...f, name: newName } : f));
    }
  };

  const createFolder = (name: string) => {
    const newFolder: Folder = {
      id: Date.now().toString(),
      name,
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`
    };
    setFolders(prev => [...prev, newFolder]);
  };

  const deleteFolder = (folderId: string) => {
    setFolders(prev => prev.filter(f => f.id !== folderId));
    setChats(prev => prev.map(c => c.folderId === folderId ? { ...c, folderId: undefined } : c));
  };

  const handleChatMouseMove = (e: React.MouseEvent) => {
    const rect = chatBarRef.current?.getBoundingClientRect();
    if (rect) {
      setChatMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  };

  const handleChatClick = (e: React.MouseEvent) => {
    const rect = chatBarRef.current?.getBoundingClientRect();
    if (rect) {
      const newRipple = {
        id: Date.now(),
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      setRipples(prev => [...prev, newRipple]);
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== newRipple.id));
      }, 600);
    }
  };

  const startCharge = () => {
    if (!input.trim() || isSending) return;
    const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-sci-fi-power-up-recharge-1721.mp3');
    audio.volume = 0.2;
    audio.play().catch(() => {});
    
    chargeTimerRef.current = setInterval(() => {
      setChargeProgress(prev => {
        if (prev >= 100) {
          clearInterval(chargeTimerRef.current!);
          return 100;
        }
        return prev + 5;
      });
    }, 50);
  };

  const endCharge = () => {
    if (chargeTimerRef.current) {
      clearInterval(chargeTimerRef.current);
      if (chargeProgress >= 100) {
        handleSend();
      }
      setChargeProgress(0);
    }
  };

  const handleSend = async (textOverride?: string) => {
    const trimmedInput = textOverride || input.trim();
    if (!trimmedInput || isThinking) return;

    // Send Shockwave Effect
    setIsSending(true);
    setTimeout(() => setIsSending(false), 600);

    const now = Date.now();
    const currentMinute = Math.floor(now / 60000);
    
    // Reset RPM if minute changed
    if (rpm.lastMinute !== currentMinute) {
      setRpm({ count30: 0, count25: 0, lastMinute: currentMinute });
    }

    let currentChatId = activeChatId;
    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: trimmedInput.slice(0, 30) + (trimmedInput.length > 30 ? '...' : ''),
        messages: [],
        mode,
        language,
        lastTimestamp: Date.now()
      };
      setChats(prev => [newChat, ...prev]);
      setActiveChatId(newChat.id);
      currentChatId = newChat.id;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: trimmedInput,
      attachments: attachments.length > 0 ? [...attachments] : undefined,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setAttachments([]);

    // Local Math Calculation Check
    const localResult = evaluateMathLocally(trimmedInput);
    if (localResult && attachments.length === 0) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `🔢 **${t.mathResult}** ${localResult}`,
        timestamp: Date.now()
      }]);
      return;
    }

    if (theme === Theme.GALAXY) {
      setIsWarping(true);
      setTimeout(() => setIsWarping(false), 500);
    }

    setIsThinking(true);
    const controller = new AbortController();
    setAbortController(controller);

    let assistantContent = '';
    let currentSources: GroundingSource[] = [];
    const assistantId = (Date.now() + 1).toString();

    try {
      const stream = sendMessageStream(trimmedInput, messages, mode, language, attachments, controller.signal, isEcoMode, currentModel);
      
      setMessages(prev => [...prev, {
        id: assistantId,
        role: 'assistant',
        content: '',
        thought: '',
        timestamp: Date.now()
      }]);

      setIsAssistantResponding(true);
      let assistantThought = '';
      for await (const chunk of stream) {
        const c = chunk as any;
        assistantContent += c.text;
        assistantThought += c.thought || '';
        
        if (c.sources && c.sources.length > 0) {
          currentSources = [...currentSources, ...c.sources];
          // Deduplicate
          currentSources = Array.from(new Map(currentSources.map(item => [item.uri, item])).values());
        }

        setMessages(prev => prev.map(m => 
          m.id === assistantId ? { ...m, content: assistantContent, thought: assistantThought, groundingSources: currentSources } : m
        ));
      }
      setIsAssistantResponding(false);

      // Parse suggestions
      const suggestionMatch = assistantContent.match(/\[SUGGESTIONS: (.*?)\]/);
      if (suggestionMatch) {
        const suggestions = suggestionMatch[1].split(',').map(s => s.trim()).filter(s => s.length > 0);
        
        // Remove suggestions tag from display and add to message
        setMessages(prev => prev.map(m => 
          m.id === assistantId ? { 
            ...m, 
            content: assistantContent.replace(/\[SUGGESTIONS: .*?\]/, '').trim(),
            suggestedQuestions: suggestions
          } : m
        ));
      }

      // Increment RPD & RPM on success
      // Removed client-side rate limiting updates

    } catch (err: any) {
      console.error(err);
      let errorMessage = `⚠️ ${t.coreConnectionFailed}: ${err.message || 'Unknown error'}`;
      
      if (err.message?.includes('429')) {
        const countdownEnd = now + 60000 - (now % 60000);
        errorMessage = `⚠️ **${t.serverOverload}**\n\n${t.serverOverloadDetail}`;
        
        // Sync local state removed

      }

      setMessages(prev => prev.map(m => 
        m.id === assistantId ? { ...m, content: errorMessage, countdownEnd: err.message?.includes('429') ? now + 60000 - (now % 60000) : undefined } : m
      ));
    } finally {
      setIsThinking(false);
      setAbortController(null);
    }
  };

  const handleStop = () => {
    if (abortController) {
      abortController.abort();
      setIsThinking(false);
      setAbortController(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      const newAttachment: Attachment = {
        name: file.name,
        type: file.type.startsWith('image/') ? 'image' : 'file',
        mimeType: file.type,
        data: base64
      };
      setAttachments(prev => [...prev, newAttachment]);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            const base64 = result.split(',')[1];
            const newAttachment: Attachment = {
              name: `pasted-image-${Date.now()}.png`,
              type: 'image',
              mimeType: file.type,
              data: base64
            };
            setAttachments(prev => [...prev, newAttachment]);
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    // Optional: Add a toast or temporary "Copied!" state
  };

  const handleVote = (id: string) => {
    setVotes(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const UPCOMING_UPDATES = [
    { id: 'voice', ...t.updates.voice },
    { id: 'vision', ...t.updates.vision },
    { id: 'workspace', ...t.updates.workspace },
    { id: 'memory', ...t.updates.memory },
    { id: 'plugins', ...t.updates.plugins },
    { id: 'code_interpreter', ...t.updates.code_interpreter },
    { id: 'search_plus', ...t.updates.search_plus },
    { id: 'mobile_app', ...t.updates.mobile_app }
  ];

  const handlePromptBuilderSend = () => {
    const { role, context, task, constraints, format } = promptBuilder;
    if (!task.trim()) return;

    const structuredPrompt = `
[ROLE]: ${role || 'AI Assistant'}
[CONTEXT]: ${context || 'General conversation'}
[TASK]: ${task}
[CONSTRAINTS]: ${constraints || 'None'}
[FORMAT]: ${format || 'Standard response'}
`.trim();

    setInput(structuredPrompt);
    setIsPromptBuilderActive(false);
    // Clear fields after generating
    setPromptBuilder({ role: '', context: '', task: '', constraints: '', format: '' });
  };

  const handleChatBarMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!chatBarRef.current) return;
    const rect = chatBarRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;
    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'transform 0.1s'
    });
  };

  const handleChatBarMouseLeave = () => {
    setTiltStyle({
      transform: `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
      transition: 'transform 0.5s ease-out'
    });
  };

  const handleChatBarKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else if (e.key.length === 1) {
      const rect = chatBarRef.current?.getBoundingClientRect();
      if (rect) {
        // Get cursor position roughly
        const target = e.target as HTMLTextAreaElement;
        const textBeforeCursor = target.value.substring(0, target.selectionStart);
        const lines = textBeforeCursor.split('\n');
        const currentLine = lines[lines.length - 1];
        
        // Approximate position
        const charWidth = 8; // approx width of a char
        const lineHeight = 24; // approx line height
        const paddingLeft = 24; // p-6 is 24px
        const paddingTop = 24; // p-6 is 24px
        
        const x = paddingLeft + (currentLine.length * charWidth) % (rect.width - paddingLeft * 2);
        const y = paddingTop + (lines.length - 1) * lineHeight;

        let color = 'text-blue-400';
        if (theme === Theme.MATRIX) color = 'text-green-500';
        else if (theme === Theme.CYBERPUNK) color = 'text-pink-500';
        else if (theme === Theme.GALAXY) color = 'text-purple-400';
        else if (theme === Theme.PIXEL) color = 'text-yellow-400';

        const newParticle = { id: Date.now() + Math.random(), x, y, char: e.key, color };
        setTypingParticles(prev => [...prev, newParticle]);
        setTimeout(() => {
          setTypingParticles(prev => prev.filter(p => p.id !== newParticle.id));
        }, 1000);
      }
    }
  };

  if (isIntroActive) {
    return (
      <div className="fixed inset-0 z-50 bg-primary flex flex-col items-center justify-center">
        <div className="relative w-28 h-28 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-[2.5rem] flex items-center justify-center text-4xl font-black text-white shadow-[0_0_60px_rgba(37,99,235,0.4)] animate-pulse">
          TM
        </div>
        <div className="mt-8 text-3xl font-black tracking-tighter text-text-primary font-mono uppercase">
          {introText}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen z-0 ${(theme === Theme.GALAXY || theme === Theme.PIXEL) ? 'bg-transparent' : 'bg-primary'} ${theme === Theme.PIXEL ? 'pixel-theme' : ''} text-text-primary overflow-hidden font-sans transition-colors duration-300 relative ${(isSucking || isShrinking || isExploding || nukeStage === 'explosion') ? 'singularity-shake nuke-shake-active' : ''} ${nukeStage === 'missile' ? 'static-glitch' : ''} ${nukeStage === 'explosion' ? 'shockwave-distortion chromatic-aberration' : ''} ${nukeStage === 'emp-blackout' ? 'emp-blackout' : ''} ${nukeStage === 'aftermath' ? 'toxic-glow' : ''} ${(nukeStage === 'explosion' || nukeStage === 'emp-blackout' || nukeStage === 'aftermath') ? 'thermal-burn' : ''}`}>
      {/* Nuclear Explosion Effects */}
      {theme === Theme.PIXEL && (
        <>
          <NuclearFallout 
            stage={nukeStage} 
            center={nukeCenter}
          />
          {nukeStage === 'flash' && <div className="fixed inset-0 bg-white z-[10000] animate-flash-white" />}
        </>
      )}

      {/* Matrix Rain Drop Particles */}
      {typingParticles.map(p => (
        <div 
          key={p.id}
          className="fixed pointer-events-none z-[10000] font-mono text-lg animate-matrix-char-fall"
          style={{ left: p.x, top: p.y, color: p.color }}
        >
          {p.char}
        </div>
      ))}
      
      {/* GALAXY theme: slow appearance, suck, shrink, then explode */}
      {isBlackHoleActive && (
        <div className={`singularity ${isShrinking ? 'black-hole-shrink' : ''}`} />
      )}

      {/* RGB Progress Bar */}
      {theme === Theme.CYBERPUNK && progress > 0 && (
        <div className="fixed top-0 left-0 h-1 bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 z-[100] transition-all duration-300" style={{ width: `${progress}%` }} />
      )}

      {/* Mouse Trail */}
      {mouseTrail.map(t => (
        <div 
          key={t.id} 
          className="fixed pointer-events-none w-2 h-2 rounded-full z-[9999] animate-ping"
          style={{ left: t.x, top: t.y, backgroundColor: t.color, boxShadow: `0 0 10px ${t.color}` }}
        />
      ))}

      {/* Dynamic Mesh Gradient Background */}
      <div className={`fixed inset-0 -z-10 mesh-gradient-bg transition-opacity duration-1000 ${isThinking ? 'thinking opacity-40' : 'opacity-20'}`}></div>
      
      {/* Matrix Rain Effect */}
      {(isMatrixMode || theme === Theme.MATRIX) && <MatrixRain />}

      {/* Galaxy Background */}
      {theme === Theme.GALAXY && <GalaxyBackground scrollOffset={scrollOffset} isWarping={isWarping} isBlackHoleActive={isBlackHoleActive} isShrinking={isShrinking} accretionIntensity={accretionIntensity} supernovaTrigger={supernovaTrigger} isThinking={isThinking} isAssistantResponding={isAssistantResponding} />}

      {/* Pixel Background */}
      {theme === Theme.PIXEL && (
        <>
          <div className="pixel-bg" />
          <div className="pixel-stars" />
          <div className="pixel-clouds" />
          <div className="pixel-mountains" />
          <div className="shooting-star" />
          <div className="pixel-overlay" />
          <div className="scanline" />
        </>
      )}

      {/* Zen Mode Toggle (Floating) */}
      {isZenMode && (
        <button 
          onClick={() => setIsZenMode(false)}
          className="fixed top-4 right-4 z-50 p-3 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 text-text-secondary hover:text-text-primary transition-all shadow-xl animate-in fade-in zoom-in"
          title="Exit Zen Mode"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
        </button>
      )}

      {/* Main UI Container */}
      <div className={`flex flex-1 overflow-hidden transition-all duration-[1000ms] ease-out ${isUiHidden ? 'opacity-0 scale-95 blur-2xl pointer-events-none' : 'opacity-100 scale-100 blur-0'}`}>
        <aside className={`
          fixed lg:static z-40 h-full bg-secondary transition-all duration-500
          ${(isSidebarOpen && !isZenMode) ? 'w-72 opacity-100' : 'w-0 opacity-0 -translate-x-full lg:translate-x-0 lg:w-0 overflow-hidden'}
        `}>
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-black text-white shadow-lg">TM</div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">TheMaster</h1>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-tertiary rounded-lg transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <button 
            onClick={() => createNewChat()}
            disabled={isThinking}
            className="flex items-center gap-3 w-full p-4 mb-8 bg-blue-600 hover:bg-blue-500 rounded-2xl text-sm font-black text-white transition-all group shadow-lg shadow-blue-600/20 disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            {t.newChat}
          </button>

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-6">
            {/* Folders Section */}
            <div className="p-3 rounded-2xl bg-secondary/10">
              <div className="flex items-center justify-between px-1 mb-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-text-secondary font-black">{t.workspaces}</p>
                <button onClick={() => {
                  const name = prompt(t.newFolderPrompt);
                  if (name) createFolder(name);
                }} className="p-1 hover:bg-tertiary rounded text-text-secondary hover:text-text-primary">
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </button>
              </div>
              
              <div className="space-y-1">
                {folders.map(folder => (
                  <div key={folder.id} className="group">
                    <div 
                      onClick={() => {
                        // Toggle folder expansion logic could go here
                      }}
                      className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-tertiary transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: folder.color }} />
                        <span className="text-xs font-bold text-text-secondary group-hover:text-text-primary">{folder.name}</span>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={(e) => renameFolder(folder.id, e)} className="p-1 hover:bg-tertiary rounded text-text-secondary">
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); deleteFolder(folder.id); }} className="p-1 hover:bg-tertiary rounded text-text-secondary">
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                      </div>
                    </div>
                    <div className="ml-6 mt-1 space-y-1">
                      {chats.filter(c => c.folderId === folder.id).map(chat => (
                        <div 
                          key={chat.id}
                          onClick={() => selectChat(chat.id)}
                          className={`group/chat flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${activeChatId === chat.id ? 'bg-blue-600/10 text-blue-400' : 'text-text-secondary hover:bg-tertiary hover:text-text-primary'}`}
                        >
                          <span className={`truncate max-w-[120px] ${deletingChatId === chat.id ? (theme === Theme.MATRIX ? 'font-mono matrix-fade-out' : theme === Theme.CYBERPUNK ? 'cyberpunk-glitch-text font-bold' : '') : ''}`}>
                            {deletingChatId === chat.id ? binaryTitle : chat.title}
                          </span>
                          <div className="flex items-center gap-1 opacity-0 group-hover/chat:opacity-100 transition-opacity">
                            <button onClick={(e) => renameChat(chat.id, e)} className="p-1 hover:bg-tertiary rounded">
                              <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            </button>
                            <button onClick={(e) => deleteChat(chat.id, e)} className="p-1 hover:bg-tertiary rounded">
                              <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Uncategorized Chats */}
            <div className="p-3 rounded-2xl bg-secondary/10">
              <p className="px-1 mb-3 text-[10px] uppercase tracking-[0.2em] text-text-secondary font-black">{t.recentChats}</p>
              <div className="space-y-1">
                {chats.filter(c => !c.folderId).map(chat => (
                  <div 
                    key={chat.id}
                    onClick={() => selectChat(chat.id)}
                    className={`group flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${activeChatId === chat.id ? 'bg-blue-600/10 text-blue-400' : 'text-text-secondary hover:bg-tertiary hover:text-text-primary'}`}
                  >
                    <div className="flex items-center gap-3 truncate">
                      <svg className="w-4 h-4 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                      <span className={`truncate ${deletingChatId === chat.id ? (theme === Theme.MATRIX ? 'font-mono matrix-fade-out' : theme === Theme.CYBERPUNK ? 'cyberpunk-glitch-text font-bold' : '') : ''}`}>
                        {deletingChatId === chat.id ? binaryTitle : chat.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => renameChat(chat.id, e)} className="p-1 hover:bg-tertiary rounded text-text-secondary">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      </button>
                      <button onClick={(e) => deleteChat(chat.id, e)} className="p-1 hover:bg-tertiary rounded text-text-secondary">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

            <div className="mt-8 pt-6">
              <button 
                onClick={() => setIsUpdatesModalOpen(true)}
                className="w-full p-4 rounded-2xl bg-gradient-to-br from-emerald-600/10 to-teal-600/10 flex items-center justify-between group hover:from-emerald-600/20 hover:to-teal-600/20 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500">{t.roadmap}</p>
                    <p className="text-[9px] text-text-secondary">{t.expectedUpdate}</p>
                  </div>
                </div>
                <svg className="w-4 h-4 text-text-secondary group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </button>
            </div>

            <div className="mt-auto pt-6">
              <div className="flex items-center gap-4 p-3 rounded-2xl hover:bg-tertiary transition-all cursor-default group">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-xs font-black text-white shadow-xl group-hover:scale-110 transition-transform">TM</div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold truncate text-text-primary">TheMaster Core</p>
                <p className="text-[11px] text-text-secondary truncate font-medium uppercase tracking-widest">TM v2.0 - v2.D</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className={`flex-1 flex flex-col relative min-w-0 bg-transparent ${theme === Theme.MATRIX ? 'matrix phosphor-glow' : ''}`}>
          {/* Mode Transition Effect */}
          <AnimatePresence>
            {isModeChanging && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.15, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className={`fixed inset-0 pointer-events-none z-[100] bg-gradient-to-br ${modeStyles.glow}`}
              />
            )}
          </AnimatePresence>

          {theme === Theme.MATRIX && <Scanlines />}
          <header className={`absolute top-0 left-0 right-0 z-30 flex items-center justify-between p-4 lg:p-6 bg-transparent transition-opacity duration-300 ${isZenMode ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            <div className="flex items-center gap-4">
              {!isSidebarOpen && (
                <button 
                  onClick={() => setIsSidebarOpen(true)} 
                  className="p-2.5 hover:bg-tertiary rounded-xl transition-all text-text-secondary hover:text-text-primary"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                </button>
              )}
              <button 
                onClick={() => setIsZenMode(true)}
                className="p-2.5 hover:bg-tertiary rounded-xl transition-all text-text-secondary hover:text-text-primary"
                title="Enter Zen Mode"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4"></circle></svg>
              </button>
            </div>
            
            <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setIsModelMenuOpen(!isModelMenuOpen)}
                className="p-2.5 hover:bg-tertiary rounded-xl transition-all text-text-secondary hover:text-text-primary flex items-center gap-2"
                title="Select Model"
              >
                <span className="text-[10px] font-black uppercase tracking-widest">
                  TM Core 2.3
                </span>
              </button>

              {isModelMenuOpen && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-secondary rounded-2xl shadow-2xl py-2 animate-in slide-in-from-top-2 duration-200 z-50">
                    <button
                      onClick={() => { setCurrentModel('gemini-2.5-flash'); setIsModelMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-[11px] font-bold transition-colors text-blue-400 bg-blue-500/5`}
                    >
                      TM Core 2.3
                    </button>
                </div>
              )}
            </div>
            {/* Galaxy Ambient Sound Toggle */}
            {theme === Theme.GALAXY && (
              <button
                onClick={() => setIsAmbientSoundOn(!isAmbientSoundOn)}
                className={`p-2 rounded-xl transition-all duration-300 flex items-center gap-2 ${
                  isAmbientSoundOn 
                    ? 'bg-purple-500/20 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)]' 
                    : 'bg-white/5 text-text-secondary hover:bg-white/10'
                }`}
                title={t.ambientSound}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
                <span className="text-xs font-medium hidden sm:inline">{t.ambientSound}</span>
              </button>
            )}

            <div className="relative">
              <button 
                onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
                className="p-2.5 hover:bg-tertiary rounded-xl transition-all text-text-secondary hover:text-text-primary flex items-center gap-2"
                title={t.customTheme}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>
                <span className="hidden md:inline text-[10px] font-black uppercase tracking-widest">{t.customTheme}</span>
              </button>

              {isThemeMenuOpen && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-secondary rounded-2xl shadow-2xl py-2 animate-in slide-in-from-top-2 duration-200 z-50">
                  {Object.values(Theme).map(th => (
                    <button
                      key={th}
                      onClick={() => { setTheme(th); setIsThemeMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-[11px] font-bold transition-colors flex items-center gap-2 ${theme === th ? 'text-blue-400 bg-blue-500/5' : 'text-text-secondary hover:bg-tertiary hover:text-text-primary'}`}
                    >
                      <div className={`w-2 h-2 rounded-full ${
                        th === Theme.DARK ? 'bg-neutral-800' :
                        th === Theme.LIGHT ? 'bg-white border border-gray-200' :
                        th === Theme.MATRIX ? 'bg-green-500' :
                        th === Theme.CYBERPUNK ? 'bg-yellow-400' :
                        'bg-emerald-400'
                      }`} />
                      {t.themes[th]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button 
                onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}
                className={`
                  px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 flex items-center gap-2
                  ${theme === Theme.DARK 
                    ? 'bg-blue-600/10 text-blue-400 hover:bg-blue-600/20' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/20'
                  }
                `}
              >
                {t.languages[language]}
                <svg className={`w-3 h-3 transition-transform duration-300 ${isLanguageMenuOpen ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 9l6 6 6-6"></path></svg>
              </button>

              {isLanguageMenuOpen && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-secondary rounded-2xl shadow-2xl py-2 animate-in slide-in-from-top-2 duration-200 z-50">
                  {Object.values(Language).map(l => (
                    <button
                      key={l}
                      onClick={() => { handleLanguageChange(l); setIsLanguageMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-[11px] font-bold transition-colors ${language === l ? 'text-blue-400 bg-blue-500/5' : 'text-text-secondary hover:bg-tertiary hover:text-text-primary'}`}
                    >
                      {UI_TRANSLATIONS[l].languages[l]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        <div 
          ref={scrollRef} 
          onScroll={(e) => setScrollOffset(e.currentTarget.scrollTop)}
          className={`flex-1 overflow-y-auto p-4 lg:p-10 space-y-12 scroll-smooth no-scrollbar pt-24 relative ${isNuking ? 'nuke-text-clear' : ''}`}
        >
          {theme === Theme.GALAXY && <SpaceDust />}
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 opacity-60">
              <div className={`relative group hover:scale-105 transition-transform duration-500 ${theme === Theme.CYBERPUNK ? 'avatar-aura' : ''}`}>
                <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-[2.5rem] blur-2xl opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative w-24 h-24 rounded-[2.5rem] bg-secondary flex items-center justify-center shadow-2xl">
                  <div className="w-10 h-10 rounded-full bg-blue-500 animate-pulse font-black text-white flex items-center justify-center text-[10px]">TM</div>
                </div>
              </div>
              <div className="space-y-4">
                <h2 className={`text-4xl font-black tracking-tight text-text-primary uppercase ${theme === Theme.CYBERPUNK ? 'rainbow-text' : ''}`}>THEMASTER</h2>
                <p className="text-text-secondary text-lg font-medium leading-relaxed tracking-wide uppercase text-[10px] tracking-[0.4em]">
                  Version 2.D • Enterprise Intelligence
                </p>
              </div>
            </div>
          )}

          {messages.map((m, idx) => (
            <div 
              key={m.id} 
              className={`flex gap-4 lg:gap-8 ${m.role === 'user' ? 'justify-end' : ''} animate-slide-up ${isNuking ? 'thanos-snap' : ''}`}
              style={{ animationDelay: `${Math.min(idx * 0.05, 0.5)}s` }}
            >
              {m.role === 'assistant' && (
                <div className={`w-11 h-11 rounded-2xl bg-secondary flex-shrink-0 flex items-center justify-center text-xs font-black overflow-hidden shadow-2xl self-start mt-1 hover:scale-110 transition-transform duration-300 ${theme === Theme.CYBERPUNK ? 'avatar-aura' : ''}`}>
                   <div className={`w-full h-full ${modeStyles.aiIcon} flex items-center justify-center text-white text-[10px]`}>TM</div>
                </div>
              )}
              <div className={`max-w-[90%] lg:max-w-[80%] space-y-4 group/msg hover:scale-[1.01] hover:rotate-[0.5deg] transition-transform duration-300 perspective-1000`}>
                <div className={`p-6 rounded-[2rem] shadow-2xl leading-relaxed text-[15px] border ${modeStyles.bubble} ${
                  m.role === 'user' 
                    ? `bg-tertiary text-text-primary rounded-tr-none ml-auto user-bubble ${theme === Theme.GALAXY ? 'user-bubble-galaxy' : ''}` 
                    : `bg-secondary/40 text-text-primary rounded-tl-none ai-bubble ${theme === Theme.GALAXY ? 'ai-bubble-galaxy' : ''}`
                } ${theme === Theme.MATRIX ? 'matrix-text' : ''} ${theme === Theme.CYBERPUNK ? 'glow-bubble' : ''} ${theme === Theme.GALAXY ? 'glass-panel' : ''} ${isNuking && nukeStage !== 'idle' ? 'burn-mark' : ''}`}>
                  {isNuking && nukeStage !== 'idle' && <div className="burn-smoke" />}
                  {m.role === 'assistant' && m.thought && (
                    <details className="mb-6 group">
                      <summary className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary cursor-pointer hover:text-text-primary transition-colors list-none">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500/50 animate-pulse" />
                        {t.thoughtProcess}
                        <svg className="w-3 h-3 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="6 9 12 15 18 9"></polyline></svg>
                      </summary>
                      <div className="mt-4 pl-4 text-text-secondary text-sm font-serif italic leading-relaxed">
                        <MarkdownRenderer content={m.thought} theme={theme} matrixMode={theme === Theme.MATRIX} matrixTrigger={matrixTrigger} />
                      </div>
                    </details>
                  )}
                  
                  <div className="relative">
                    <MarkdownRenderer content={m.content} theme={theme} matrixMode={theme === Theme.MATRIX} matrixTrigger={matrixTrigger} />
                    {theme === Theme.MATRIX && isThinking && idx === messages.length - 1 && m.role === 'assistant' && <span className="terminal-cursor" />}
                  </div>
                  
                  {m.role === 'assistant' && (
                    <div className="mt-4 flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <button className="p-1.5 hover:bg-tertiary rounded-lg text-text-secondary hover:text-emerald-500 transition-colors" title={t.helpful}>
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
                        </button>
                        <button className="p-1.5 hover:bg-tertiary rounded-lg text-text-secondary hover:text-red-500 transition-colors" title={t.notHelpful}>
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3"></path></svg>
                        </button>
                      </div>
                      <button 
                        onClick={() => handleCopy(m.content)}
                        className="text-[10px] font-bold text-text-secondary hover:text-text-primary uppercase tracking-widest transition-colors"
                      >
                        Copy
                      </button>
                    </div>
                  )}
                  
                  {m.role === 'assistant' && m.groundingSources && m.groundingSources.length > 0 && (
                    <div className="mt-8 pt-6">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary mb-4 flex items-center gap-2">
                        <svg className="w-3 h-3 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                        {t.verifiedSources}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {m.groundingSources.map((source, sIdx) => (
                          <a 
                            key={sIdx}
                            href={source.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-4 rounded-2xl bg-tertiary/30 hover:bg-tertiary/60 transition-all group flex flex-col gap-2 shadow-sm"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                  <svg className="w-3 h-3 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary truncate max-w-[100px]">
                                  {new URL(source.uri).hostname.replace('www.', '')}
                                </span>
                              </div>
                              <svg className="w-3 h-3 text-text-secondary group-hover:text-blue-400 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                            </div>
                            <span className="text-xs font-bold text-text-secondary line-clamp-1 group-hover:text-text-primary transition-colors">
                              {source.title}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {m.role === 'assistant' && m.suggestedQuestions && m.suggestedQuestions.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-white/5">
                      <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary mb-3">Gợi ý câu hỏi:</p>
                      <div className="flex flex-wrap gap-2">
                        {m.suggestedQuestions.map((q, i) => (
                          <div key={i} className="relative group/suggestion">
                            <button
                              onClick={() => handleSend(q)}
                              className={`
                                px-4 py-2 rounded-2xl text-[11px] font-bold transition-all border pr-8
                                ${theme === Theme.GALAXY 
                                  ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-500/30 text-blue-200 hover:from-blue-500/30 hover:to-purple-500/30 hover:border-blue-400/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:-translate-y-0.5 backdrop-blur-md' 
                                  : 'bg-white/5 border-white/10 text-text-secondary hover:bg-white/10 hover:text-text-primary'}
                              `}
                            >
                              {q}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setMessages(prev => prev.map(msg => 
                                  msg.id === m.id ? { ...msg, suggestedQuestions: msg.suggestedQuestions?.filter((_, idx) => idx !== i) } : msg
                                ));
                              }}
                              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-text-secondary hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover/suggestion:opacity-100 transition-all"
                            >
                              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex gap-4 lg:gap-8 items-center animate-in fade-in duration-300">
              <div className="w-11 h-11 rounded-2xl bg-secondary flex items-center justify-center shadow-2xl">
                <div className="w-5 h-5 rounded-full border-2 border-t-blue-500 animate-spin"></div>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-xs text-text-secondary font-black uppercase tracking-[0.2em] animate-pulse">
                  {mode === AIMode.DEEP ? t.analyzingDeep : t.processingData}
                </p>
                <button 
                  onClick={handleStop}
                  className="text-[9px] text-red-500/60 hover:text-red-500 font-bold uppercase tracking-widest transition-colors text-left"
                >
                  {t.stopGenerating}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 lg:p-10">
          <div className="max-w-4xl mx-auto space-y-6">
            <div 
              className="relative group"
              onMouseMove={handleChatBarMouseMove}
              onMouseLeave={handleChatBarMouseLeave}
              style={tiltStyle}
            >
              {/* Magic Chips */}
              {magicChips.length > 0 && (
                <div className="absolute bottom-full left-0 mb-4 flex gap-2 animate-in slide-in-from-bottom-2 fade-in duration-300">
                  {magicChips.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={chip.action}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-md border border-white/5 hover:scale-105 transition-transform ${chip.color}`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              )}

              {isBlackHoleActive && <div className="singularity" />}
              {isShrinking && <div className="singularity black-hole-shrink" />}
              {isExploding && <div className="singularity black-hole-explode-safe" />}

              {/* Dynamic Gradient Border (Effect 1) */}
              <div className={`absolute -inset-[3px] bg-gradient-to-r ${modeStyles.glow} rounded-[2.5rem] blur-md opacity-0 transition-all duration-700 ${isFocused ? 'opacity-100 animate-gradient-xy' : 'group-hover:opacity-50'} ${keyFlash ? 'opacity-100 scale-[1.02]' : ''}`}></div>
              
              <div 
                ref={chatBarRef}
                onMouseMove={handleChatMouseMove}
                onClick={handleChatClick}
                className={`
                relative backdrop-blur-2xl rounded-[2rem] shadow-2xl overflow-hidden border transition-all duration-500 
                ${(isMatrixMode || theme === Theme.MATRIX) ? 'bg-blue-950/90 border-blue-500/50 shadow-[0_0_30px_rgba(37,99,235,0.3)] ring-1 ring-blue-400/30' : 
                  theme === Theme.CYBERPUNK ? 'bg-black/60 backdrop-blur-3xl border-transparent shadow-[0_0_40px_rgba(255,255,255,0.1)] rgb-border rgb-chat-bar glass-rgb' :
                  theme === Theme.GALAXY ? `galaxy-chat-bar ${isFocused ? 'galaxy-chat-bar-active scale-[1.01]' : ''}` :
                  theme === Theme.PIXEL ? `pixel-chat-bar ${isFocused ? 'scale-[1.01]' : ''}` :
                  `${modeStyles.bg} ${modeStyles.border} hover:border-white/20`}
                ${(isFocused && !(isMatrixMode || theme === Theme.MATRIX || theme === Theme.CYBERPUNK || theme === Theme.GALAXY || theme === Theme.PIXEL)) ? `ring-2 ring-offset-0 ring-opacity-30 translate-y-[-4px] shadow-lg` : ''}
                ${isNuking ? 'nuke-text-clear' : ''}
                ${isSending ? 'send-shockwave' : ''}
                ${isThinking ? 'breathing-aura' : ''}
              `}
              style={{
                borderColor: wpm > 100 ? '#ef4444' : wpm > 50 ? '#f59e0b' : undefined,
                boxShadow: isFocused ? `0 10px 40px -10px ${wpm > 100 ? 'rgba(239, 68, 68, 0.3)' : wpm > 50 ? 'rgba(245, 158, 11, 0.3)' : 'rgba(59, 130, 246, 0.2)'}` : undefined
              }}
              >
                <div className="glass-reflection" />
                {ripples.map(ripple => (
                  <div 
                    key={ripple.id} 
                    className="liquid-ripple" 
                    style={{ left: ripple.x, top: ripple.y }} 
                  />
                ))}

                {/* Matrix Character Drops */}
                {matrixDrops.map(d => (
                  <div key={d.id} className="matrix-char-drop" style={{ left: `${d.x}%`, top: `${d.y}px` }}>{d.char}</div>
                ))}
                
                {/* Dynamic Cast Shadow based on mouse */}
                <div 
                  className="absolute inset-0 pointer-events-none rounded-[2.5rem] opacity-20"
                  style={{
                    boxShadow: `${(chatMousePos.x - 150) / 10}px ${(chatMousePos.y - 30) / 10}px 20px rgba(0,0,0,0.5)`
                  }}
                />
                
                {/* Typing Particles (Effect 2) */}
                {typingParticles.map(p => (
                  <div 
                    key={p.id}
                    className={`absolute pointer-events-none font-mono text-lg font-bold ${p.color} typing-particle`}
                    style={{ left: p.x, top: p.y, '--tx': Math.random() } as React.CSSProperties}
                  >
                    {theme === Theme.PIXEL ? '■' : p.char}
                  </div>
                ))}
                
                {/* Mode Specific Background Animation */}
                <div className={`absolute inset-0 pointer-events-none ${modeStyles.animationClass}`} />
                {theme === Theme.PIXEL && <div className="pixel-border" />}
                {mode === AIMode.CREATIVE && (
                  <>
                    <div className="mode-creative-sparkle" style={{ top: '20%', left: '10%', animationDelay: '0s' }} />
                    <div className="mode-creative-sparkle" style={{ top: '60%', left: '80%', animationDelay: '0.5s' }} />
                    <div className="mode-creative-sparkle" style={{ top: '30%', left: '40%', animationDelay: '1.2s' }} />
                  </>
                )}

                {theme === Theme.GALAXY && <div className="galaxy-scanline" />}
                
                {/* Audio Visualizer */}
                <AudioVisualizer isActive={theme === Theme.CYBERPUNK && (isThinking || input.length > 0)} />

                {/* Matrix Input Background */}
                {theme === Theme.MATRIX && <div className="matrix-input-bg" />}

                {/* Progressive Gradient Bar */}
                {isThinking && (
                  <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 animate-[gradient-move_2s_linear_infinite] bg-[length:200%_100%] z-10"></div>
                )}
                
                {/* Formatting Toolbar (Update 4) */}
                {isFocused && (
                  <div className="flex items-center gap-1 px-6 pt-3 animate-in fade-in slide-in-from-bottom-1 duration-200">
                    <button onClick={() => setInput(prev => prev + '**bold**')} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-text-primary transition-colors" title="Bold">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path></svg>
                    </button>
                    <button onClick={() => setInput(prev => prev + '*italic*')} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-text-primary transition-colors" title="Italic">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="19" y1="4" x2="10" y2="4"></line><line x1="14" y1="20" x2="5" y2="20"></line><line x1="15" y1="4" x2="9" y2="20"></line></svg>
                    </button>
                    <button onClick={() => setInput(prev => prev + '`code`')} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-text-primary transition-colors" title="Code">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
                    </button>
                    <div className="w-px h-3 bg-white/10 mx-1" />
                    <span className="text-[9px] font-bold text-text-secondary uppercase tracking-widest">Rich Text</span>
                  </div>
                )}

                {/* Particles */}
                {particles.map(p => (
                  <div 
                    key={p.id} 
                    className={`particle ${theme === Theme.CYBERPUNK ? '' : 'text-blue-400'}`} 
                    style={{ left: `${p.left}%`, bottom: '20px' }} 
                  />
                ))}

                {attachments.length > 0 && (
                  <div className="flex gap-3 px-6 py-3 overflow-x-auto no-scrollbar">
                    {attachments.map((att, idx) => (
                      <div key={idx} className="relative group flex-shrink-0">
                        <div className="flex flex-col items-center gap-2 p-2 rounded-xl bg-white/5 border border-white/10 w-24 h-24 justify-center animate-in zoom-in-95 duration-200">
                          {att.type === 'image' ? (
                            <img src={`data:${att.mimeType};base64,${att.data}`} alt={att.name} className="w-full h-12 object-cover rounded-lg" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>
                            </div>
                          )}
                          <span className="text-[9px] text-text-secondary truncate w-full text-center">{att.name}</span>
                        </div>
                        <button 
                          onClick={() => setAttachments(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute -top-2 -right-2 p-1 rounded-full bg-red-500 text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                        >
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Actions Bar */}
                {isFocused && input.length === 0 && (
                  <div className="flex items-center gap-2 px-6 py-2 overflow-x-auto no-scrollbar animate-in slide-in-from-bottom-2 duration-300">
                    {[
                      { icon: '✨', label: 'Summarize', prompt: 'Summarize this: ' },
                      { icon: '🌍', label: 'Translate', prompt: 'Translate this to Vietnamese: ' },
                      { icon: '✍️', label: 'Fix Grammar', prompt: 'Fix the grammar of this: ' },
                      { icon: '💻', label: 'Explain Code', prompt: 'Explain this code: ' },
                    ].map((action, idx) => (
                      <button
                        key={idx}
                        onClick={() => setInput(action.prompt)}
                        className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-text-secondary hover:text-text-primary hover:bg-white/10 transition-all hover:scale-105"
                      >
                        <span>{action.icon}</span>
                        <span>{action.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="px-6 pt-4 pb-6 relative">
                  <div className="relative">
                    {/* Mode Badge */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={mode}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute -top-1 left-0 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-[10px] font-bold text-text-secondary/60 uppercase tracking-tighter z-20 pointer-events-none"
                      >
                        <span>{theme === Theme.PIXEL ? '👾' : modeStyles.icon}</span>
                        <span>{theme === Theme.PIXEL ? 'PIXEL CONSOLE' : modeStyles.label}</span>
                      </motion.div>
                    </AnimatePresence>

                    {/* Ghost Text Suggestion */}
                    {suggestion && (
                      <div className="absolute inset-0 pointer-events-none py-2 text-[16px] font-medium text-text-secondary/30 whitespace-pre-wrap break-words">
                        <span className="opacity-0">{input}</span>
                        {suggestion}
                      </div>
                    )}
                      <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={handleInputChange}
                        onPaste={handlePaste}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        onKeyDown={(e) => {
                          if (e.key === 'Tab' && suggestion) {
                            e.preventDefault();
                            setInput(input + suggestion);
                            setSuggestion('');
                          }
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                          }
                        }}
                        placeholder={theme === Theme.PIXEL ? '> Insert coin to continue...' : `${t.ask} TheMaster (${t.modes[mode]})`}
                        disabled={isThinking || nukeStage !== 'idle'}
                        maxLength={2065}
                        className={`w-full bg-transparent border-none outline-none focus:outline-none focus:ring-0 focus:border-none text-[16px] resize-none py-2 max-h-60 min-h-[44px] text-text-primary placeholder-text-secondary font-medium ${(isBlackHoleActive || isShrinking || isExploding) ? 'black-hole-suck' : ''} ${theme === Theme.GALAXY ? 'galaxy-text-float' : ''} ${isMatrixFading ? 'matrix-text-glitch' : ''} ${isCyberpunkDeleting ? 'cyberpunk-glitch-text' : ''} ${isNuking ? 'thanos-snap' : ''} embossed-text`}
                        rows={1}
                      />
                  </div>
                  
                  {/* Character Counter & Progress Ring */}
                  {input.length > 0 && (
                    <div className="absolute right-6 bottom-0 flex items-center gap-2 animate-in fade-in duration-300">
                      <div className="relative w-5 h-5">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                          <circle
                            cx="18" cy="18" r="16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            className="text-white/10"
                          />
                          <circle
                            cx="18" cy="18" r="16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeDasharray={`${(input.length / 2065) * 100} 100`}
                            className={`transition-all duration-300 ${
                              input.length > 1000 ? 'text-red-500' : 
                              input.length > 500 ? 'text-yellow-500' : 
                              'text-blue-500'
                            }`}
                          />
                        </svg>
                      </div>
                      <span className={`text-[10px] font-bold tabular-nums ${
                        input.length > 1000 ? 'text-red-400' : 'text-text-secondary'
                      }`}>
                        {input.length}/2065
                      </span>
                    </div>
                  )}
                </div>

                <div className={`
                  flex items-center justify-between px-6 py-3 bg-white/5 border-t border-white/5
                  ${isThinking ? 'opacity-50 pointer-events-none' : ''}
                `}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isThinking}
                      className={`p-2 hover:bg-white/10 rounded-xl text-text-secondary hover:text-blue-400 transition-all ${theme === Theme.CYBERPUNK ? 'breathing-btn' : ''} ${theme === Theme.GALAXY ? 'galaxy-float' : ''}`}
                      title={t.uploadFile}
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

                    {/* Clear Input Button */}
                    {input.length > 0 && (
                      <button 
                        onClick={handleClear}
                        className="p-2 hover:bg-red-500/10 rounded-xl text-text-secondary hover:text-red-400 transition-all animate-in zoom-in-90 duration-200"
                        title="Clear Input"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    )}

                    {/* Voice Input (Update 3) */}
                    <button 
                      className={`p-2 hover:bg-white/10 rounded-xl text-text-secondary hover:text-red-400 transition-all relative group ${theme === Theme.GALAXY ? 'galaxy-float' : ''}`}
                      style={{ animationDelay: '0.5s' }}
                      title="Voice Input (Coming Soon)"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity animate-pulse"></span>
                    </button>

                    <div className="relative">
                      <button 
                        onClick={() => { setIsToolsMenuOpen(!isToolsMenuOpen); setIsModeMenuOpen(false); }}
                        className={`p-2 hover:bg-white/10 rounded-xl transition-all ${isToolsMenuOpen ? 'bg-white/10 text-blue-400' : 'text-text-secondary hover:text-blue-400'} ${theme === Theme.GALAXY ? 'galaxy-float' : ''}`}
                        style={{ animationDelay: '1s' }}
                        title={t.tools}
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                      </button>
                      
                      {isToolsMenuOpen && (
                        <div 
                          className="absolute bottom-full left-0 mb-2 w-64 max-h-[80vh] min-h-[200px] overflow-y-auto bg-secondary/90 backdrop-blur-xl rounded-2xl shadow-2xl py-2 animate-in slide-in-from-bottom-2 duration-200 z-[9999] border border-white/10"
                        >
                          <p className="px-4 py-2 text-[9px] font-black uppercase tracking-widest text-text-secondary">{t.specializedTools}</p>
                          
                          <div className="h-px bg-white/10 my-1 mx-2" />

                          {[AIMode.CODE, AIMode.CREATIVE, AIMode.MATH, AIMode.TRADING].map(m => (
                            <button
                              key={m}
                              onClick={() => { setMode(m); setIsToolsMenuOpen(false); }}
                              className={`w-full text-left px-4 py-3 text-xs font-bold transition-colors flex items-center justify-between ${mode === m ? 'text-blue-400 bg-blue-500/10' : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'}`}
                            >
                              <div className="flex flex-col">
                                <span>{t.modes[m]}</span>
                                <span className="text-[9px] font-medium text-text-secondary">
                                  {m === AIMode.CODE ? t.codeDev : m === AIMode.MATH ? t.mathSci : m === AIMode.CREATIVE ? 'Sáng tạo & Nghệ thuật' : t.marketAnalysis}
                                </span>
                              </div>
                              {mode === m && <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(37,99,235,0.8)]" />}
                            </button>
                          ))}

                          <div className="h-px bg-white/10 my-1 mx-2" />

                          <button
                            onClick={() => { setIsPromptBuilderActive(true); setIsToolsMenuOpen(false); }}
                            className="w-full text-left px-4 py-3 text-xs font-bold transition-colors flex items-center gap-3 text-emerald-400 hover:bg-emerald-500/10"
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                            <div className="flex flex-col">
                              <span>{t.promptBuilder}</span>
                              <span className="text-[9px] font-medium text-text-secondary">{t.promptBuilderDesc}</span>
                            </div>
                          </button>
                          
                          <button
                            onClick={() => { setPromptBuilder({...promptBuilder, task: 'Dịch văn bản sau sang tiếng Việt/Anh...'}); setIsToolsMenuOpen(false); setIsPromptBuilderActive(true); }}
                            className="w-full text-left px-4 py-3 text-xs font-bold transition-colors flex items-center gap-3 text-orange-400 hover:bg-orange-500/10"
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                            <div className="flex flex-col">
                              <span>Dịch thuật</span>
                              <span className="text-[9px] font-medium text-text-secondary">Chuyển đổi ngôn ngữ</span>
                            </div>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <button 
                      onClick={() => window.open('https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&controls=0&modestbranding=1&rel=0', '_blank')}
                      className="flex items-center gap-3 px-4 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 transition-all group"
                    >
                      <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{t.upgradePro}</span>
                      <div className="px-1.5 py-0.5 rounded bg-blue-600 text-[8px] font-black text-white uppercase">Pro</div>
                    </button>

                    <button 
                      onClick={() => setIsEcoMode(!isEcoMode)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${isEcoMode ? 'bg-emerald-600/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'bg-tertiary/50 text-text-secondary hover:bg-tertiary'}`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${isEcoMode ? 'bg-emerald-500 animate-pulse' : 'bg-text-secondary'}`} />
                      <span className="text-[10px] font-black uppercase tracking-widest">{t.ecoMode}</span>
                    </button>

                    <div className="relative">
                      <button 
                        onClick={() => { setIsModeMenuOpen(!isModeMenuOpen); setIsToolsMenuOpen(false); }}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-tertiary/50 text-[11px] font-bold text-text-primary hover:bg-tertiary transition-all"
                      >
                        {t.modes[mode]}
                        <svg className={`w-3 h-3 transition-transform ${isModeMenuOpen ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="6 9 12 15 18 9"></polyline></svg>
                      </button>

                      {isModeMenuOpen && (
                        <div className="absolute bottom-full right-0 mb-4 w-64 bg-secondary rounded-2xl shadow-2xl py-2 animate-in slide-in-from-bottom-2 duration-200 z-50 overflow-hidden">
                          <p className="px-4 py-2 text-[9px] font-black uppercase tracking-widest text-text-secondary">TheMaster Core v2.D</p>
                          {[AIMode.CHAT, AIMode.FAST, AIMode.DEEP, AIMode.CREATIVE, AIMode.RESEARCH].map(m => (
                            <button
                              key={m}
                              onClick={() => { setMode(m); setIsModeMenuOpen(false); }}
                              className={`w-full text-left px-4 py-3.5 text-xs font-bold transition-colors flex items-center justify-between ${mode === m ? 'text-blue-400 bg-blue-500/5' : 'text-text-secondary hover:bg-tertiary hover:text-text-primary'}`}
                            >
                              <div className="flex flex-col">
                                <span>{t.modes[m]}</span>
                                <span className="text-[9px] font-medium text-text-secondary">
                                  {m === AIMode.FAST ? t.modeFastDesc : m === AIMode.DEEP ? t.modeDeepDesc : m === AIMode.CREATIVE ? t.modeCreativeDesc : m === AIMode.RESEARCH ? t.modeResearchDesc : t.modeChatDesc}
                                </span>
                              </div>
                              {mode === m && <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <button 
                      onMouseDown={startCharge}
                      onMouseUp={endCharge}
                      onMouseLeave={endCharge}
                      className={`
                        p-3 rounded-xl transition-all focus:outline-none focus:ring-0 overflow-hidden relative group
                        ${(!input.trim() && !isThinking)
                          ? 'text-text-secondary bg-transparent hover:bg-white/5' 
                          : theme === Theme.CYBERPUNK ? 'text-white bg-red-600 shadow-lg shadow-red-600/20 breathing-btn' : 
                            theme === Theme.GALAXY ? 'text-white galaxy-warp-btn' :
                            'text-white bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-600/20'
                        }
                      `}
                      style={{
                        backgroundColor: chargeProgress > 0 ? `rgb(${100 + chargeProgress * 1.5}, ${100 - chargeProgress}, ${255 - chargeProgress * 2})` : undefined,
                        transform: chargeProgress > 0 ? `scale(${1 + chargeProgress / 500}) rotate(${Math.sin(chargeProgress) * 2}deg)` : undefined
                      }}
                    >
                      <div 
                        className="absolute bottom-0 left-0 h-1 bg-white/50 transition-all"
                        style={{ width: `${chargeProgress}%` }}
                      />
                      {isThinking && (
                        <div className="absolute inset-0 border-2 border-white/20 rounded-xl animate-spin border-t-transparent"></div>
                      )}
                      {theme === Theme.GALAXY && (input.trim() || isThinking) ? (
                        <svg className={`w-5 h-5 ${isThinking ? 'animate-pulse' : 'group-hover:scale-110'} transition-transform`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <circle cx="12" cy="12" r="10" className="opacity-50" />
                          <path d="M12 2a10 10 0 0 1 10 10" className="animate-spin origin-center" />
                          <circle cx="12" cy="12" r="4" fill="currentColor" className="animate-pulse" />
                        </svg>
                      ) : (input.trim() || isThinking) ? (
                        <svg className={`w-5 h-5 ${isThinking ? 'animate-fly-away' : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                      ) : (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-[9px] text-center text-text-secondary font-black uppercase tracking-[0.3em] opacity-40">
              TheMaster Core v2.D • Enterprise Intelligence
            </p>
          </div>
        </div>
      </main>
      </div>

      {isPromptBuilderActive && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-secondary w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-8 flex items-center justify-between bg-tertiary/20">
              <div>
                <h3 className="text-xl font-black text-text-primary uppercase tracking-tighter">Prompt Builder</h3>
                <p className="text-[10px] text-text-secondary font-bold uppercase tracking-widest mt-1">Thiết kế câu lệnh chuyên nghiệp</p>
              </div>
              <button onClick={() => setIsPromptBuilderActive(false)} className="p-2 hover:bg-tertiary rounded-xl text-text-secondary transition-colors">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest ml-1">Vai trò (Role)</label>
                  <input 
                    type="text" 
                    placeholder="VD: Chuyên gia Python, Bác sĩ tâm lý..."
                    value={promptBuilder.role}
                    onChange={e => setPromptBuilder({...promptBuilder, role: e.target.value})}
                    className="w-full bg-tertiary/50 rounded-2xl px-4 py-3 text-sm outline-none transition-all text-text-primary placeholder-text-secondary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest ml-1">Bối cảnh (Context)</label>
                  <input 
                    type="text" 
                    placeholder="VD: Đang viết app quản lý kho, Đang buồn..."
                    value={promptBuilder.context}
                    onChange={e => setPromptBuilder({...promptBuilder, context: e.target.value})}
                    className="w-full bg-tertiary/50 rounded-2xl px-4 py-3 text-sm outline-none transition-all text-text-primary placeholder-text-secondary"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest ml-1">Nhiệm vụ chính (Task) *</label>
                <textarea 
                  placeholder="Bạn muốn AI làm gì cụ thể? (Bắt buộc)"
                  value={promptBuilder.task}
                  onChange={e => setPromptBuilder({...promptBuilder, task: e.target.value})}
                  className="w-full bg-tertiary/50 rounded-2xl px-4 py-3 text-sm outline-none transition-all min-h-[120px] resize-none text-text-primary placeholder-text-secondary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest ml-1">Ràng buộc (Constraints)</label>
                <textarea 
                  placeholder="VD: Không dùng thư viện ngoài, Trả lời ngắn gọn..."
                  value={promptBuilder.constraints}
                  onChange={e => setPromptBuilder({...promptBuilder, constraints: e.target.value})}
                  className="w-full bg-tertiary/50 rounded-2xl px-4 py-3 text-sm outline-none transition-all min-h-[80px] resize-none text-text-primary placeholder-text-secondary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest ml-1">Định dạng (Format)</label>
                <input 
                  type="text" 
                  placeholder="VD: Bảng so sánh, Code kèm giải thích, Thơ lục bát..."
                  value={promptBuilder.format}
                  onChange={e => setPromptBuilder({...promptBuilder, format: e.target.value})}
                  className="w-full bg-tertiary/50 rounded-2xl px-4 py-3 text-sm outline-none transition-all text-text-primary placeholder-text-secondary"
                />
              </div>
            </div>

            <div className="p-8 bg-tertiary/20 flex gap-4">
              <button 
                onClick={() => setIsPromptBuilderActive(false)}
                className="flex-1 py-4 rounded-2xl text-sm font-bold text-text-secondary hover:bg-tertiary transition-all"
              >
                Hủy bỏ
              </button>
              <button 
                onClick={handlePromptBuilderSend}
                disabled={!promptBuilder.task.trim()}
                className="flex-[2] py-4 rounded-2xl bg-blue-600 text-sm font-black text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:grayscale"
              >
                Tạo & Đưa vào khung chat
              </button>
            </div>
          </div>
        </div>
      )}
      {isUpdatesModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-secondary w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-8 flex items-center justify-between bg-tertiary/20">
              <div>
                <h3 className="text-xl font-black text-text-primary uppercase tracking-tighter">{t.roadmapTitle}</h3>
                <p className="text-[10px] text-text-secondary font-bold uppercase tracking-widest mt-1">{t.voteForFeatures}</p>
              </div>
              <button onClick={() => setIsUpdatesModalOpen(false)} className="p-2 hover:bg-tertiary rounded-xl text-text-secondary transition-colors">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-4 no-scrollbar">
              {UPCOMING_UPDATES.map((update) => (
                <div key={update.id} className="p-5 rounded-3xl bg-tertiary/20 flex items-center justify-between group hover:bg-tertiary/40 transition-all">
                  <div className="flex-1 pr-4">
                    <h4 className="text-sm font-black text-text-primary uppercase tracking-tight">{update.title}</h4>
                    <p className="text-xs text-text-secondary mt-1">{update.desc}</p>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <button 
                      onClick={() => handleVote(update.id)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                    >
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
                      {t.vote}
                    </button>
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                      {votes[update.id] || 0} {t.votes}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-8 bg-tertiary/10">
              <p className="text-[9px] text-center text-text-secondary font-bold uppercase tracking-[0.2em]">
                {t.voteNote}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
