import React, { useState, useEffect, useRef } from 'react';
import '../assets/css/Pomodoro.css';

const PomodoroTimer = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // en segundos
  const [isRunning, setIsRunning] = useState(false);
  const [cycle, setCycle] = useState(1); // ciclo actual de Pomodoros
  const [mode, setMode] = useState('study'); // 'study' | 'shortBreak' | 'longBreak'
  const timerRef = useRef(null);

  const formatTime = (seconds) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }

    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  useEffect(() => {
    if (timeLeft === 0) {
      clearInterval(timerRef.current);

      if (mode === 'study') {
        if (cycle % 4 === 0) {
          setMode('longBreak');
          setTimeLeft(15 * 60);
        } else {
          setMode('shortBreak');
          setTimeLeft(5 * 60);
        }
      } else {
        setMode('study');
        setTimeLeft(25 * 60);
        setCycle((prev) => prev + 1);
      }

      setIsRunning(false);
    }
  }, [timeLeft, mode, cycle]);

  const handleStartPause = () => {
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    clearInterval(timerRef.current);
    setIsRunning(false);
    setTimeLeft(mode === 'study' ? 25 * 60 : mode === 'shortBreak' ? 5 * 60 : 15 * 60);
  };

  return (
    <div className={`pomodoro-container ${mode}`}>
      <h3>
        {mode === 'study' ? 'Estudiar' : mode === 'shortBreak' ? 'Descanso corto' : 'Descanso largo'}
      </h3>
      <div className="timer-display">{formatTime(timeLeft)}</div>
      <div className="controls">
        <button onClick={handleStartPause}>{isRunning ? 'Pausar' : 'Iniciar'}</button>
        <button onClick={handleReset}>Reiniciar</button>
      </div>
      <p className="cycle-indicator">Ciclo: {cycle}</p>
    </div>
  );
};

export default PomodoroTimer;
