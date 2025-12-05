import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Coffee, Trophy, Volume2, VolumeX } from 'lucide-react';

const PomodoroTimer = () => {
  const modes = {
    easy: { name: 'Fácil', workTime: 15 * 60, color: 'bg-green-500' },
    standard: { name: 'Estándar', workTime: 25 * 60, color: 'bg-blue-500' },
    pro: { name: 'Pro', workTime: 35 * 60, color: 'bg-purple-500' }
  };

  const [selectedMode, setSelectedMode] = useState('standard');
  const [timeLeft, setTimeLeft] = useState(modes.standard.workTime);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [pomodorosToday, setPomodorosToday] = useState(0);
  const [consecutivePomodoros, setConsecutivePomodoros] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastCompletionTime, setLastCompletionTime] = useState(null);
  const [showNotification, setShowNotification] = useState(false);
  
  const audioRef = useRef(null);
  const currentDate = new Date().toDateString();
  const storedDate = useRef(currentDate);

  // Cargar datos del localStorage al inicio
  useEffect(() => {
    const stored = localStorage.getItem('pomodoroData');
    if (stored) {
      const data = JSON.parse(stored);
      if (data.date === currentDate) {
        setPomodorosToday(data.count || 0);
      } else {
        // Nuevo día, resetear contador
        localStorage.setItem('pomodoroData', JSON.stringify({ date: currentDate, count: 0 }));
      }
    }
  }, [currentDate]);

  // Timer principal
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  // Verificar latencia de 5 minutos
  useEffect(() => {
    if (lastCompletionTime && !isActive) {
      const checkLatency = setInterval(() => {
        const now = Date.now();
        const elapsed = (now - lastCompletionTime) / 1000 / 60; // minutos
        if (elapsed > 5 && consecutivePomodoros > 0) {
          // Se rompió la racha
          setConsecutivePomodoros(0);
        }
      }, 1000);
      return () => clearInterval(checkLatency);
    }
  }, [lastCompletionTime, isActive, consecutivePomodoros]);

  const playSound = () => {
    if (soundEnabled && audioRef.current) {
      audioRef.current.play().catch(e => console.log('Error playing sound:', e));
    }
  };

  const handleTimerComplete = () => {
    setIsActive(false);
    playSound();
    setShowNotification(true);
    setLastCompletionTime(Date.now());
    
    setTimeout(() => setShowNotification(false), 5000);

    if (!isBreak) {
      // Completó un pomodoro de trabajo
      const newCount = pomodorosToday + 1;
      setPomodorosToday(newCount);
      localStorage.setItem('pomodoroData', JSON.stringify({ date: currentDate, count: newCount }));
      
      const newConsecutive = consecutivePomodoros + 1;
      setConsecutivePomodoros(newConsecutive);
      
      // Determinar tipo de descanso
      if (newConsecutive % 4 === 0) {
        setTimeLeft(15 * 60); // Descanso largo
      } else {
        setTimeLeft(5 * 60); // Descanso corto
      }
      setIsBreak(true);
    } else {
      // Completó un descanso
      setTimeLeft(modes[selectedMode].workTime);
      setIsBreak(false);
    }
  };

  const handleStart = () => {
    setIsActive(true);
  };

  const handleReset = () => {
    setIsActive(false);
    if (isBreak) {
      // Si está en descanso, resetear al descanso
      const isLongBreak = consecutivePomodoros % 4 === 0;
      setTimeLeft(isLongBreak ? 15 * 60 : 5 * 60);
    } else {
      // Si está en trabajo, resetear al tiempo de trabajo
      setTimeLeft(modes[selectedMode].workTime);
    }
  };

  const handleModeChange = (mode) => {
    if (!isActive) {
      setSelectedMode(mode);
      setTimeLeft(modes[mode].workTime);
      setIsBreak(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isBreak 
    ? ((timeLeft) / (consecutivePomodoros % 4 === 0 ? 15 * 60 : 5 * 60)) * 100
    : ((modes[selectedMode].workTime - timeLeft) / modes[selectedMode].workTime) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <audio ref={audioRef} src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUKng77RgGwU7k9n0y3goBC5+zPLaizsKGGS46+mjUBELTKXh8bllHAU2jdXzxnkpBSl6yvHejj8LFmG36OylUxILSqPg8bZoHwY8ldv0yXYnBDCAz/PajDsIGGe67OmhTxAMT6jh8LJeGgQ5kdj0zXoqBSt9y/HajD0KF2S56+ijURELTKXh8bhmHgY7lNr0yXYnBDGBzvPajDoIGWi98OWdTQwOT6jg8LNeGgU6k9n0zHooBC1+zPLaizsKGGS46+mjUBELTKXh8bhkHQc8ltv0yHUmBDKBzvLZijkIF2i78OScTQ0NT6jg77NdGgQ7k9n0zHkoBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc8ltv0yHUmBDOBzvLZijkIF2i78OScTQ0NT6jg77NdGgQ8k9n0zHkoBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc9ltv0yHUmBDOBzvLZijkIF2m88OScTQ0OT6jg77NdGgQ9lNn0y3koBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc9ltv0yHUmBDOBzvLZijkIF2m88OScTQ0OT6jg77NdGgQ9lNn0y3koBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc9ltv0yHUmBDOBzvLZijkIF2m88OScTQ0OT6jg77NdGgQ9lNn0y3koBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc9ltv0yHUmBDOBzvLZijkIF2m88OScTQ0OT6jg77NdGgQ9lNn0y3koBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc9ltv0yHUmBDOBzvLZijkIF2m88OScTQ0OT6jg77NdGgQ9lNn0y3koBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc9ltv0yHUmBDOBzvLZijkIF2m88OScTQ0OT6jg77NdGgQ9lNn0y3koBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc9ltv0yHUmBDOBzvLZijkIF2m88OScTQ0OT6jg77NdGgQ9lNn0y3koBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc9ltv0yHUmBDOBzvLZijkIF2m88OScTQ0OT6jg77NdGgQ9lNn0y3koBC5+zPLaizwLF2S46+mjUBEMS6Xh8bhkHQc9ltv0yHUmBDOBzvLZijkIF2m88OScTQ0OT6jg77NdGgQ9lNn0y3ko" />
      
      {/* Notificación */}
      {showNotification && (
        <div className="fixed top-4 right-4 bg-white rounded-lg shadow-2xl p-6 animate-bounce z-50 border-4 border-yellow-400">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <div>
              <p className="font-bold text-lg text-gray-900">
                {isBreak ? '¡Descanso completado!' : '¡Pomodoro completado!'}
              </p>
              <p className="text-sm text-gray-600">
                {isBreak ? 'Hora de volver al trabajo' : 'Toma un descanso'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">🍅 Pomodoro Timer</h1>
          <p className="text-gray-300">Técnica de productividad con intervalos de trabajo</p>
        </div>

        {/* Stats Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Trophy className="w-8 h-8 text-yellow-400" />
              <div>
                <p className="text-sm text-gray-300">Pomodoros hoy</p>
                <p className="text-3xl font-bold text-white">{pomodorosToday}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Coffee className="w-8 h-8 text-orange-400" />
              <div>
                <p className="text-sm text-gray-300">Racha actual</p>
                <p className="text-3xl font-bold text-white">{consecutivePomodoros}</p>
              </div>
            </div>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
            >
              {soundEnabled ? (
                <Volume2 className="w-6 h-6 text-white" />
              ) : (
                <VolumeX className="w-6 h-6 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        {/* Main Timer Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
          {/* Mode Selector */}
          <div className="flex gap-3 mb-8">
            {Object.entries(modes).map(([key, mode]) => (
              <button
                key={key}
                onClick={() => handleModeChange(key)}
                disabled={isActive}
                className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                  selectedMode === key
                    ? `${mode.color} text-white shadow-lg scale-105`
                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                } ${isActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="text-sm opacity-80">{mode.name}</div>
                <div className="text-lg">{mode.workTime / 60} min</div>
              </button>
            ))}
          </div>

          {/* Status Badge */}
          <div className="text-center mb-6">
            <span className={`inline-block px-6 py-2 rounded-full text-sm font-semibold ${
              isBreak 
                ? 'bg-orange-500/20 text-orange-300 border-2 border-orange-500' 
                : 'bg-blue-500/20 text-blue-300 border-2 border-blue-500'
            }`}>
              {isBreak 
                ? (consecutivePomodoros % 4 === 0 ? '☕ Descanso Largo (15 min)' : '☕ Descanso Corto (5 min)')
                : '💪 Tiempo de Trabajo'}
            </span>
          </div>

          {/* Circular Progress */}
          <div className="relative w-64 h-64 mx-auto mb-8">
            <svg className="transform -rotate-90 w-64 h-64">
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-white/10"
              />
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={754}
                strokeDashoffset={754 - (754 * progress) / 100}
                className={isBreak ? 'text-orange-400' : 'text-blue-400'}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl font-bold text-white mb-2">
                  {formatTime(timeLeft)}
                </div>
                <div className="text-sm text-gray-300">
                  {isActive ? 'En progreso...' : 'Listo para comenzar'}
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleStart}
              disabled={isActive}
              className={`flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all ${
                isActive
                  ? 'bg-gray-600 cursor-not-allowed opacity-50'
                  : 'bg-green-500 hover:bg-green-600 shadow-lg hover:shadow-xl transform hover:scale-105'
              } text-white`}
            >
              <Play className="w-6 h-6" />
              Iniciar
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-8 py-4 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold text-lg transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <RotateCcw className="w-6 h-6" />
              Reiniciar
            </button>
          </div>

          {/* Info */}
          <div className="mt-6 text-center text-sm text-gray-400">
            <p>💡 Después de 4 pomodoros consecutivos, tendrás un descanso largo de 15 minutos</p>
            <p className="mt-1">⏱️ Máximo 5 minutos entre pomodoros para mantener la racha</p>
          </div>
        </div>

        {/* Donation Section */}
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 mt-6 border border-white/10">
          <div className="text-center">
            <p className="text-gray-300 mb-4">
              ¿Te está ayudando esta herramienta? ☕
            </p>
            <p className="text-sm text-gray-400 mb-4">
              Si este Pomodoro Timer te hace más productivo, considera invitarme un café. 
              Tu apoyo me ayuda a seguir creando herramientas gratuitas para todos.
            </p>
            <a
              href="https://ko-fi.com/ponchobeltran"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Coffee className="w-5 h-5" />
              Apóyame en Ko-fi
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-gray-400 text-sm">
          <p>Basado en la Técnica Pomodoro de Francesco Cirillo</p>
        </div>
      </div>
    </div>
  );
};

export default PomodoroTimer;
