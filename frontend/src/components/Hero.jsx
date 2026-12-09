import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, ArrowDown } from 'lucide-react';

const SLOGANS = [
  'Дизайн. Проще.',
  'ПРОЩЕ. Заказывать дизайн проще, чем кажется.',
  'Сложные задачи — ПРОЩЕ решение.',
  'Твой дизайн-проект. ПРОЩЕ.',
];

export const Hero = ({ onStartSearch }) => {
  const [slogan, setSlogan] = useState('Дизайн. Проще.');
  const splitLead = slogan.startsWith('ПРОЩЕ.') ? 'ПРОЩЕ.' : '';
  const titleRemainder = splitLead ? slogan.slice(splitLead.length).trim() : slogan;
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const particlesRef = useRef([]);
  const rafRef = useRef(null);

  useEffect(() => {
    // Первый визит или нет
    const hasVisited = localStorage.getItem('proshche_has_visited');
    if (!hasVisited) {
      setSlogan('Дизайн. Проще.');
      localStorage.setItem('proshche_has_visited', 'true');
    } else {
      const idx = Math.floor(Math.random() * SLOGANS.length);
      setSlogan(SLOGANS[idx]);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Инициализируем размер канваса
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Создаём частицы — 100 штук
    const COUNT = 54;
    particlesRef.current = Array.from({ length: COUNT }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.1 + 0.35,
      opacity: Math.random() * 0.36 + 0.16,
    }));

    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Анимационный цикл
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pts = particlesRef.current;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];

        // Притяжение к курсору
        const dx = mx - p.x;
        const dy = my - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180 && dist > 1) {
          p.vx += (dx / dist) * 0.012;
          p.vy += (dy / dist) * 0.012;
        }

        // Лёгкое случайное блуждание
        p.vx += (Math.random() - 0.5) * 0.008;
        p.vy += (Math.random() - 0.5) * 0.008;

        // Ограничиваем скорость
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > 0.7) {
          p.vx = (p.vx / speed) * 0.7;
          p.vy = (p.vy / speed) * 0.7;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Оборачиваем по краям экрана
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Рисуем точку
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(20,20,20,${p.opacity})`;
        ctx.fill();

        // Рисуем линии между близкими частицами
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const lx = q.x - p.x;
          const ly = q.y - p.y;
          const ld = Math.sqrt(lx * lx + ly * ly);
          if (ld < 125) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(20,20,20,${0.055 * (1 - ld / 125)})`;
            ctx.lineWidth = 0.35;
            ctx.stroke();
          }
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <section className="hero relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden bg-white">
      {/* Канвас с частицами — поверх фона, под текстом */}
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }} />

      {/* Контент страницы — поверх канваса */}
      <div className="hero-content relative z-10 flex flex-col items-center justify-center text-center max-w-[88rem] mx-auto w-full gap-10">
        <span className="hero-eyebrow text-[10px] sm:text-xs font-mono uppercase tracking-[0.35em] text-neutral-500">Дизайн-платформа нового формата</span>
        <h1 className="w-full text-[4.5rem] sm:text-[6.75rem] md:text-[9rem] lg:text-[9rem] font-medium tracking-[-0.07em] text-white uppercase leading-[0.96]">
          {splitLead ? (
            <>
              <span className="hero-lead hero-accent">{splitLead}</span>
              <span className="block">{titleRemainder}</span>
            </>
          ) : slogan.includes('«ПРОЩЕ»') ? (
            <>
              {slogan.split('«ПРОЩЕ»')[0]}
              <span className="hero-accent">«ПРОЩЕ»</span>
              {slogan.split('«ПРОЩЕ»')[1]}
            </>
          ) : slogan.includes('ПРОЩЕ') ? (
            <>
              {slogan.split('ПРОЩЕ')[0]}
              <span className="hero-accent">ПРОЩЕ</span>
              {slogan.split('ПРОЩЕ').slice(1).join('ПРОЩЕ')}
            </>
          ) : slogan}
        </h1>

        <div className="hero-actions flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={onStartSearch}
            className="group inline-flex items-center gap-3 px-8 py-4 bg-white text-black text-xs font-semibold uppercase tracking-[0.16em] hover:bg-neutral-200 transition-colors duration-200 cursor-pointer"
          >
            Ворваться в поиск
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          <a
            href="#workflow"
            className="inline-flex items-center gap-2 px-6 py-4 text-xs font-mono text-neutral-500 hover:text-white transition-colors"
          >
            Как это работает
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </a>
        </div>

      </div>
    </section>
  );
};
