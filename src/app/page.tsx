"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ────────────────────────────────────────────
   Animated Counter Hook
   ──────────────────────────────────────────── */
function useAnimatedCounter(end: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = performance.now();
          const tick = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * end));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [end, duration]);

  return { count, ref };
}

/* ────────────────────────────────────────────
   Scroll-triggered bounce-in hook
   ──────────────────────────────────────────── */
function useBounceIn() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

/* ────────────────────────────────────────────
   Before/After Slider Component
   ──────────────────────────────────────────── */
function BeforeAfterSlider({
  before,
  after,
  label,
}: {
  before: string;
  after: string;
  label: string;
}) {
  const [pos, setPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPos((x / rect.width) * 100);
  }, []);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (dragging.current) handleMove(e.clientX);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (dragging.current) handleMove(e.touches[0].clientX);
    };
    const onUp = () => {
      dragging.current = false;
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [handleMove]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        ref={containerRef}
        className="relative w-full h-56 rounded-2xl overflow-hidden cursor-col-resize select-none border-2 border-pink-200"
        onMouseDown={(e) => {
          dragging.current = true;
          handleMove(e.clientX);
        }}
        onTouchStart={(e) => {
          dragging.current = true;
          handleMove(e.touches[0].clientX);
        }}
      >
        {/* Before side */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
          <div className="text-center p-6">
            <div className="text-3xl mb-2">😔</div>
            <p className="text-gray-600 text-sm font-medium">{before}</p>
            <span className="text-xs text-gray-400 mt-1 block">До</span>
          </div>
        </div>
        {/* After side (clipped) */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-pink-100 to-rose-200 flex items-center justify-center"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <div className="text-center p-6">
            <div className="text-3xl mb-2">😊</div>
            <p className="text-pink-700 text-sm font-medium">{after}</p>
            <span className="text-xs text-pink-400 mt-1 block">После</span>
          </div>
        </div>
        {/* Divider */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-lg"
          style={{ left: `${pos}%`, transform: "translateX(-50%)" }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center text-pink-400 text-xs font-bold">
            ↔
          </div>
        </div>
      </div>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
    </div>
  );
}

/* ────────────────────────────────────────────
   Main Page
   ──────────────────────────────────────────── */
export default function BalamAi() {
  const [selectedAmount, setSelectedAmount] = useState(5000);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Animated counters
  const counter1 = useAnimatedCounter(1200);
  const counter2 = useAnimatedCounter(350);
  const counter3 = useAnimatedCounter(60);
  const counter4 = useAnimatedCounter(16);

  // Bounce-in refs for program cards
  const bounce1 = useBounceIn();
  const bounce2 = useBounceIn();
  const bounce3 = useBounceIn();

  // Progress bar animation
  const progressRef = useRef<HTMLDivElement>(null);
  const [progressVisible, setProgressVisible] = useState(false);
  useEffect(() => {
    const el = progressRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setProgressVisible(true);
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const donationAmounts = [1000, 3000, 5000, 10000, 25000, 50000];

  const programs = [
    {
      title: "Центр дневного пребывания",
      desc: "Дневной уход и развитие для детей и молодёжи с ментальными нарушениями. Формирование навыков самопомощи и социализации.",
      back: "3 Центра дневного пребывания работают в Астане с 2010 года, модель масштабирована на Актау, Уральск и Атырау.",
      icon: "🏠",
      color: "from-pink-400 to-rose-400",
    },
    {
      title: "«Весёлый фермер»",
      desc: "Проект 2016 года при поддержке Фонда Сорос-Казахстан — создание среды для социализации людей с ментальными нарушениями.",
      back: "Создан социум, где люди с ментальными нарушениями получают навыки самостоятельной жизни и трудовой деятельности.",
      icon: "🌾",
      color: "from-purple-400 to-indigo-400",
    },
    {
      title: "Социальные исследования",
      desc: "Проведение социальных исследований для выявления проблем у детей-инвалидов и формирование инновационных решений.",
      back: "Результаты исследований легли в основу комплексной модели социальных служб для нуждающихся слоёв общества.",
      icon: "📊",
      color: "from-amber-400 to-orange-400",
    },
  ];

  const bounceRefs = [bounce1, bounce2, bounce3];

  return (
    <>
      <style>{`
        @keyframes float-heart {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); opacity: 0.7; }
          25% { transform: translateY(-30px) rotate(10deg) scale(1.1); opacity: 0.9; }
          50% { transform: translateY(-60px) rotate(-5deg) scale(1); opacity: 0.6; }
          75% { transform: translateY(-30px) rotate(5deg) scale(1.05); opacity: 0.8; }
        }
        @keyframes float-star {
          0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.5; }
          33% { transform: translateY(-40px) rotate(120deg); opacity: 0.8; }
          66% { transform: translateY(-20px) rotate(240deg); opacity: 0.6; }
        }
        @keyframes sun-glow {
          0%, 100% { box-shadow: 0 0 40px 15px rgba(251, 191, 36, 0.3); }
          50% { box-shadow: 0 0 60px 25px rgba(251, 191, 36, 0.5); }
        }
        @keyframes sun-ray {
          0%, 100% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes cloud-drift {
          0% { transform: translateX(0); }
          50% { transform: translateX(30px); }
          100% { transform: translateX(0); }
        }
        @keyframes cloud-drift-reverse {
          0% { transform: translateX(0); }
          50% { transform: translateX(-25px); }
          100% { transform: translateX(0); }
        }
        @keyframes bounce-in {
          0% { transform: translateY(60px) scale(0.9); opacity: 0; }
          60% { transform: translateY(-10px) scale(1.02); opacity: 1; }
          80% { transform: translateY(5px) scale(0.99); }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes flip-card {
          0% { transform: perspective(800px) rotateY(0deg); }
          100% { transform: perspective(800px) rotateY(180deg); }
        }
        @keyframes rainbow-grow {
          0% { transform: scaleX(0); opacity: 0; }
          100% { transform: scaleX(1); opacity: 1; }
        }
        @keyframes progress-fill {
          0% { width: 0%; }
          100% { width: var(--target-width); }
        }
        @keyframes gentle-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        .float-heart { animation: float-heart var(--duration, 6s) ease-in-out infinite; animation-delay: var(--delay, 0s); }
        .float-star { animation: float-star var(--duration, 8s) ease-in-out infinite; animation-delay: var(--delay, 0s); }
        .sun-glow { animation: sun-glow 3s ease-in-out infinite; }
        .sun-ray { animation: sun-ray 20s linear infinite; }
        .cloud-drift { animation: cloud-drift var(--duration, 8s) ease-in-out infinite; }
        .cloud-drift-reverse { animation: cloud-drift-reverse var(--duration, 10s) ease-in-out infinite; }
        .bounce-in-active { animation: bounce-in 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .rainbow-arc { animation: rainbow-grow 1.5s ease-out forwards; transform-origin: left center; }
        .progress-bar-fill { animation: progress-fill 2s ease-out forwards; }
        .gentle-pulse { animation: gentle-pulse 3s ease-in-out infinite; }
        .twinkle { animation: twinkle var(--duration, 2s) ease-in-out infinite; animation-delay: var(--delay, 0s); }

        .flip-card-inner {
          transition: transform 0.7s cubic-bezier(0.4, 0, 0.2, 1);
          transform-style: preserve-3d;
        }
        .flip-card:hover .flip-card-inner {
          transform: perspective(800px) rotateY(180deg);
        }
        .flip-card-front, .flip-card-back {
          backface-visibility: hidden;
        }
        .flip-card-back {
          transform: rotateY(180deg);
        }

        .donation-btn {
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .donation-btn:hover {
          transform: scale(1.05);
        }
        .donation-btn.active {
          transform: scale(1.1);
          box-shadow: 0 0 25px rgba(244, 114, 182, 0.4);
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-b from-pink-50 via-rose-50/30 to-white overflow-x-hidden">
        {/* ── Nav ── */}
        <nav className="bg-white/80 backdrop-blur-xl sticky top-0 z-50 shadow-sm border-b border-pink-100/50">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <span className="text-2xl font-bold flex items-center gap-2">
              <span className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-white text-sm">
                B
              </span>
              <span>
                <span className="text-pink-500">Балам</span>
                <span className="text-pink-300">-ай</span>
              </span>
            </span>
            <div className="hidden md:flex gap-8 text-sm text-gray-600 font-medium">
              <a href="#about" className="hover:text-pink-500 transition">О фонде</a>
              <a href="#programs" className="hover:text-pink-500 transition">Программы</a>
              <a href="#stories" className="hover:text-pink-500 transition">Истории</a>
              <a href="#donate" className="hover:text-pink-500 transition">Помочь</a>
              <a href="#contact" className="hover:text-pink-500 transition">Контакты</a>
            </div>
            <button
              className="md:hidden text-gray-600 p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Меню"
            >
              <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" d="M6 6l12 12M6 18L18 6" />
                ) : (
                  <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
          {mobileMenuOpen && (
            <div className="md:hidden bg-white/95 backdrop-blur-lg border-t border-pink-100 px-6 py-4 flex flex-col gap-3 text-sm">
              {[
                { href: "#about", label: "О фонде" },
                { href: "#programs", label: "Программы" },
                { href: "#stories", label: "Истории" },
                { href: "#donate", label: "Помочь" },
                { href: "#contact", label: "Контакты" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-gray-700 hover:text-pink-500 transition py-1"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </nav>

        {/* ── Hero with floating hearts/stars + sun ── */}
        <section className="relative overflow-hidden min-h-[85vh] flex items-center">
          {/* Floating hearts */}
          {[
            { left: "5%", top: "20%", size: "24px", duration: "7s", delay: "0s" },
            { left: "15%", top: "60%", size: "18px", duration: "5s", delay: "1s" },
            { left: "25%", top: "35%", size: "30px", duration: "8s", delay: "2s" },
            { left: "70%", top: "25%", size: "20px", duration: "6s", delay: "0.5s" },
            { left: "80%", top: "55%", size: "26px", duration: "9s", delay: "1.5s" },
            { left: "90%", top: "15%", size: "16px", duration: "5.5s", delay: "3s" },
            { left: "45%", top: "70%", size: "22px", duration: "7.5s", delay: "0.8s" },
            { left: "60%", top: "80%", size: "28px", duration: "6.5s", delay: "2.5s" },
          ].map((h, i) => (
            <div
              key={`heart-${i}`}
              className="float-heart absolute pointer-events-none select-none"
              style={{
                left: h.left,
                top: h.top,
                fontSize: h.size,
                "--duration": h.duration,
                "--delay": h.delay,
              } as React.CSSProperties}
            >
              💗
            </div>
          ))}

          {/* Floating stars */}
          {[
            { left: "10%", top: "15%", size: "16px", duration: "9s", delay: "0s" },
            { left: "35%", top: "10%", size: "12px", duration: "7s", delay: "1.5s" },
            { left: "55%", top: "20%", size: "14px", duration: "11s", delay: "0.5s" },
            { left: "85%", top: "40%", size: "18px", duration: "8s", delay: "2s" },
            { left: "50%", top: "5%", size: "10px", duration: "6s", delay: "3s" },
            { left: "75%", top: "70%", size: "13px", duration: "10s", delay: "1s" },
          ].map((s, i) => (
            <div
              key={`star-${i}`}
              className="float-star absolute pointer-events-none select-none"
              style={{
                left: s.left,
                top: s.top,
                fontSize: s.size,
                "--duration": s.duration,
                "--delay": s.delay,
              } as React.CSSProperties}
            >
              ⭐
            </div>
          ))}

          {/* Animated Sun */}
          <div className="absolute top-8 right-12 md:top-12 md:right-24">
            <div className="relative">
              {/* Sun rays (rotating) */}
              <div className="sun-ray absolute -inset-6">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <div
                    key={deg}
                    className="absolute top-1/2 left-1/2 w-1.5 h-8 bg-gradient-to-t from-amber-300 to-transparent rounded-full origin-bottom"
                    style={{
                      transform: `translate(-50%, -100%) rotate(${deg}deg)`,
                      transformOrigin: "50% 100%",
                    }}
                  />
                ))}
              </div>
              {/* Sun core */}
              <div className="sun-glow w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-yellow-300 to-amber-400 relative z-10">
                <div className="absolute inset-2 rounded-full bg-gradient-to-br from-yellow-200 to-amber-300" />
                {/* Face */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex gap-2 -mt-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-700" />
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-700" />
                  </div>
                </div>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-4 h-2 border-b-2 border-amber-700 rounded-b-full" />
              </div>
            </div>
          </div>

          {/* Clouds */}
          <div className="cloud-drift absolute top-16 left-8 opacity-40" style={{ "--duration": "12s" } as React.CSSProperties}>
            <div className="flex">
              <div className="w-16 h-8 bg-white rounded-full" />
              <div className="w-12 h-10 bg-white rounded-full -ml-4 -mt-2" />
              <div className="w-14 h-8 bg-white rounded-full -ml-3" />
            </div>
          </div>
          <div className="cloud-drift-reverse absolute top-32 right-44 opacity-30 hidden md:block" style={{ "--duration": "15s" } as React.CSSProperties}>
            <div className="flex">
              <div className="w-20 h-10 bg-white rounded-full" />
              <div className="w-14 h-12 bg-white rounded-full -ml-5 -mt-2" />
              <div className="w-16 h-9 bg-white rounded-full -ml-4" />
            </div>
          </div>
          <div className="cloud-drift absolute bottom-20 left-1/3 opacity-20" style={{ "--duration": "18s" } as React.CSSProperties}>
            <div className="flex">
              <div className="w-12 h-6 bg-white rounded-full" />
              <div className="w-10 h-8 bg-white rounded-full -ml-3 -mt-1" />
              <div className="w-11 h-6 bg-white rounded-full -ml-2" />
            </div>
          </div>

          {/* Decorative gradient blobs */}
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-pink-200/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-yellow-200/20 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-rose-100/10 blur-3xl" />

          {/* Content */}
          <div className="max-w-6xl mx-auto px-6 py-20 md:py-28 text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-pink-100/80 text-pink-600 text-sm font-semibold mb-8 backdrop-blur-sm">
              <span className="gentle-pulse inline-block">🌸</span>
              <span>Одна из первых НКО Астаны для людей с ментальными нарушениями</span>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Равные возможности{" "}
              <br className="hidden md:block" />
              для каждого{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">
                ребёнка
              </span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              ОФ «Благотворительный фонд поддержки детей-инвалидов БАЛАМ-АЙ» — одна из первых НКО
              в Астане, оказывающих социальные услуги людям с ментальными нарушениями. Формируем навыки
              самопомощи и всестороннее развитие для реализации равных возможностей в обществе.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a
                href="#donate"
                className="px-10 py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-full font-bold hover:from-pink-600 hover:to-rose-600 transition-all shadow-xl shadow-pink-200/50 text-lg"
              >
                Помочь сейчас 💝
              </a>
              <a
                href="#about"
                className="px-10 py-4 bg-white/80 backdrop-blur-sm text-gray-700 rounded-full font-bold hover:bg-white transition-all shadow-lg border border-pink-100 text-lg"
              >
                Узнать больше
              </a>
            </div>
          </div>
        </section>

        {/* ── Stats (animated counters) ── */}
        <section className="max-w-5xl mx-auto px-6 -mt-8 mb-20 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { counter: counter1, suffix: "+", label: "Детей получили помощь", icon: "👶", gradient: "from-pink-50 to-rose-50" },
              { counter: counter2, suffix: "+", label: "Семей поддержаны", icon: "👨‍👩‍👧", gradient: "from-purple-50 to-indigo-50" },
              { counter: counter3, suffix: "+", label: "Волонтёров", icon: "💛", gradient: "from-amber-50 to-yellow-50" },
              { counter: counter4, suffix: "", label: "Лет работы (с 2010)", icon: "⭐", gradient: "from-blue-50 to-cyan-50" },
            ].map((s, i) => (
              <div
                key={i}
                ref={s.counter.ref}
                className={`bg-gradient-to-br ${s.gradient} rounded-2xl p-6 md:p-8 text-center border border-pink-100/50 shadow-sm hover:shadow-md transition-shadow`}
              >
                <div className="text-3xl mb-3">{s.icon}</div>
                <div className="text-3xl md:text-4xl font-bold text-pink-600">
                  {s.counter.count.toLocaleString()}{s.suffix}
                </div>
                <div className="text-xs md:text-sm text-gray-500 mt-2">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Rainbow Arc Section ── */}
        <div className="relative h-16 md:h-24 overflow-hidden">
          <div className="rainbow-arc absolute left-1/2 -translate-x-1/2 bottom-0 w-[600px] md:w-[900px] h-[300px] md:h-[450px] rounded-t-full"
            style={{
              background: "conic-gradient(from 180deg, #f9a8d4, #c084fc, #93c5fd, #6ee7b7, #fde047, #fb923c, #f9a8d4)",
              WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 100%, transparent 85%, black 85%, black 100%, transparent 100%)",
              maskImage: "radial-gradient(ellipse 50% 50% at 50% 100%, transparent 85%, black 85%, black 100%, transparent 100%)",
              opacity: 0.3,
            }}
          />
        </div>

        {/* ── Mission ── */}
        <section id="about" className="max-w-6xl mx-auto px-6 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12">
            <div className="bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600 rounded-3xl p-8 md:p-12 text-white relative overflow-hidden">
              {/* Decorative circles */}
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/10 -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/5 translate-y-1/2 -translate-x-1/2" />
              <div className="relative z-10">
                <div className="text-4xl mb-4">🌷</div>
                <h2 className="text-3xl md:text-4xl font-bold mb-6">Наша миссия</h2>
                <p className="text-pink-100 leading-relaxed mb-8 text-lg">
                  Формирование навыков самопомощи, всестороннее развитие для реализации равных возможностей
                  в обществе детей с особыми нуждами. Наша цель — создание комплексной инновационной модели
                  системы социальных служб для нуждающихся слоёв общества.
                </p>
                <ul className="space-y-4">
                  {[
                    "3 Центра дневного пребывания в Астане",
                    "Социальные исследования проблем детей-инвалидов",
                    "Модель для других городов: Актау, Уральск, Атырау",
                    "Проект «Весёлый фермер» при поддержке Фонда Сорос-Казахстан",
                    "Руководитель: Жасанова Асель Рамазановна",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">
                        ✓
                      </div>
                      <span className="text-sm md:text-base">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8">Чем мы помогаем</h2>
              <div className="space-y-4">
                {[
                  { title: "Центры дневного пребывания", desc: "С 2010 года работают 3 Центра дневного пребывания «Балам-ай» для детей и молодёжи с ограниченными возможностями.", emoji: "🏥" },
                  { title: "Социальные исследования", desc: "Проводим исследования для выявления проблем у детей-инвалидов и разработки эффективных методов поддержки.", emoji: "📖" },
                  { title: "Проект «Весёлый фермер»", desc: "С 2016 года при поддержке Фонда Сорос-Казахстан — создание социума для людей с ментальными нарушениями.", emoji: "🌱" },
                  { title: "Масштабирование модели", desc: "Центр стал моделью для других городов Казахстана: Актау, Уральск, Атырау.", emoji: "🌍" },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-5 md:p-6 rounded-2xl bg-white shadow-sm border border-pink-100/50 hover:shadow-md hover:border-pink-200 transition-all group"
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-2xl group-hover:scale-110 transition-transform">{item.emoji}</span>
                      <div>
                        <h3 className="font-bold text-gray-900 mb-1 text-lg">{item.title}</h3>
                        <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Progress toward goals ── */}
        <section className="max-w-4xl mx-auto px-6 pb-16" ref={progressRef}>
          <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-3xl p-8 md:p-10 border border-pink-100/50">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Наш прогресс</h3>
            <div className="space-y-6">
              {[
                { label: "Подопечных в Центрах дневного пребывания", current: 850, goal: 1000, color: "from-pink-400 to-rose-500" },
                { label: "Семей получили социальную поддержку", current: 280, goal: 400, color: "from-purple-400 to-indigo-500" },
                { label: "Городов переняли модель Центра", current: 3, goal: 5, color: "from-amber-400 to-orange-500" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-700 font-medium">{item.label}</span>
                    <span className="text-pink-600 font-bold">{item.current} из {item.goal}</span>
                  </div>
                  <div className="h-4 bg-white rounded-full overflow-hidden shadow-inner">
                    <div
                      className={`h-full bg-gradient-to-r ${item.color} rounded-full progress-bar-fill relative`}
                      style={{
                        "--target-width": `${(item.current / item.goal) * 100}%`,
                        width: progressVisible ? `${(item.current / item.goal) * 100}%` : "0%",
                        transition: progressVisible ? "width 2s ease-out" : "none",
                      } as React.CSSProperties}
                    >
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white/50" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Programs (flip/book cards with bounce-in) ── */}
        <section id="programs" className="bg-white/50 py-16 md:py-24">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Наши программы</h2>
              <p className="text-gray-500 max-w-xl mx-auto">
                Наведите на карточку, чтобы узнать о результатах каждой программы
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {programs.map((p, i) => (
                <div
                  key={p.title}
                  ref={bounceRefs[i].ref}
                  className={`${bounceRefs[i].visible ? "bounce-in-active" : "opacity-0"}`}
                  style={{ animationDelay: `${i * 0.15}s` }}
                >
                  <div className="flip-card h-72 md:h-80 cursor-pointer">
                    <div className="flip-card-inner relative w-full h-full">
                      {/* Front */}
                      <div className="flip-card-front absolute inset-0 rounded-3xl bg-white border border-pink-100 shadow-sm p-8 flex flex-col items-center justify-center text-center">
                        <div className="text-5xl mb-4">{p.icon}</div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">{p.title}</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">{p.desc}</p>
                      </div>
                      {/* Back */}
                      <div className={`flip-card-back absolute inset-0 rounded-3xl bg-gradient-to-br ${p.color} p-8 flex flex-col items-center justify-center text-center text-white`}>
                        <div className="text-4xl mb-4">✨</div>
                        <h3 className="text-xl font-bold mb-3">Результаты</h3>
                        <p className="text-white/90 text-sm leading-relaxed">{p.back}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Stories (interactive before/after) ── */}
        <section id="stories" className="max-w-6xl mx-auto px-6 py-16 md:py-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Истории успеха</h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Перетащите ползунок, чтобы увидеть, как изменилась жизнь наших подопечных
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <BeforeAfterSlider
              before="Данияр, 3 года: не мог произнести ни слова, замкнут в себе"
              after="Данияр, 5 лет: говорит предложениями, играет с детьми!"
              label="Данияр, программа «Первые шаги»"
            />
            <BeforeAfterSlider
              before="Амина, 5 лет: не могла ходить в обычную школу"
              after="Амина, 7 лет: учится в школе, у неё много друзей!"
              label="Амина, программа «Вместе в школу»"
            />
          </div>

          {/* Testimonial quotes */}
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                quote: "Благодаря фонду наш сын начал говорить свои первые слова. Мы бесконечно благодарны за поддержку и заботу всей команды «Балам-ай».",
                name: "Мария",
                relation: "мама Данияра, 5 лет",
                emoji: "💬",
              },
              {
                quote: "«Балам-ай» дал нашей дочке возможность ходить в обычную школу. Теперь у неё есть друзья и она счастлива каждый день.",
                name: "Жанна",
                relation: "мама Амины, 7 лет",
                emoji: "💬",
              },
            ].map((s) => (
              <div
                key={s.name}
                className="bg-white rounded-3xl p-8 shadow-sm border border-pink-100/50 hover:shadow-md transition-shadow relative"
              >
                <div className="absolute -top-4 left-8 text-3xl bg-white rounded-full w-10 h-10 flex items-center justify-center shadow-sm border border-pink-100">
                  {s.emoji}
                </div>
                <p className="text-gray-700 italic leading-relaxed mb-5 mt-2 text-lg">
                  &laquo;{s.quote}&raquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 to-rose-400 flex items-center justify-center text-white font-bold text-sm">
                    {s.name[0]}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{s.name}</div>
                    <div className="text-xs text-gray-500">{s.relation}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Donate (interactive amount selector) ── */}
        <section id="donate" className="relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600" />
          <div className="absolute inset-0 opacity-10">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="twinkle absolute text-white"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  fontSize: `${8 + Math.random() * 12}px`,
                  "--duration": `${2 + Math.random() * 3}s`,
                  "--delay": `${Math.random() * 2}s`,
                } as React.CSSProperties}
              >
                ✦
              </div>
            ))}
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-6 py-16 md:py-24 text-center">
            <div className="text-5xl mb-6">💝</div>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              Помогите изменить жизнь ребёнка
            </h2>
            <p className="text-pink-100 mb-10 text-lg max-w-2xl mx-auto leading-relaxed">
              Ваша помощь позволяет нам продолжать работу 3 Центров дневного пребывания в Астане.
              Каждое пожертвование идёт на развитие навыков самопомощи и социализацию детей
              и молодёжи с ментальными нарушениями.
            </p>

            {/* Amount selector */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 md:p-10 max-w-2xl mx-auto border border-white/20">
              <p className="text-white/80 text-sm mb-5 font-medium">Выберите сумму пожертвования (тенге)</p>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {donationAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setSelectedAmount(amount)}
                    className={`donation-btn rounded-2xl py-4 px-2 font-bold text-lg border-2 transition-all ${
                      selectedAmount === amount
                        ? "active bg-white text-pink-600 border-white shadow-xl"
                        : "bg-white/10 text-white border-white/20 hover:bg-white/20 hover:border-white/40"
                    }`}
                  >
                    {amount.toLocaleString()} ₸
                  </button>
                ))}
              </div>
              <div className="text-white text-3xl font-bold mb-6">
                {selectedAmount.toLocaleString()} ₸
              </div>
              <button className="w-full py-4 bg-white text-pink-600 rounded-2xl font-bold text-lg hover:bg-pink-50 transition-colors shadow-xl">
                Пожертвовать {selectedAmount.toLocaleString()} ₸
              </button>
              <p className="text-white/50 text-xs mt-4">
                Безопасная оплата. Вы можете отменить подписку в любое время.
              </p>
            </div>
          </div>
        </section>

        {/* ── Contact ── */}
        <section id="contact" className="max-w-6xl mx-auto px-6 py-16 md:py-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Свяжитесь с нами</h2>
            <p className="text-gray-500">Мы всегда рады вашим вопросам и предложениям</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              { icon: "📍", label: "Адрес 1", value: "ул. Жанкент, 100, Астана", href: "https://maps.google.com/?q=Жанкент+100+Астана" },
              { icon: "📍", label: "Адрес 2", value: "пр. Шакерим Кудайбердыулы, 25/3, Астана", href: "https://maps.google.com/?q=Шакерим+Кудайбердыулы+25/3+Астана" },
              { icon: "🏛️", label: "БИН", value: "081240003922", href: "#contact" },
            ].map((c) => (
              <a
                key={c.label}
                href={c.href}
                className="bg-white rounded-2xl p-6 md:p-8 text-center shadow-sm border border-pink-100/50 hover:shadow-md hover:border-pink-200 transition-all group"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">{c.icon}</div>
                <div className="text-sm text-gray-500 mb-1">{c.label}</div>
                <div className="font-semibold text-gray-900">{c.value}</div>
              </a>
            ))}
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="bg-gradient-to-b from-white to-pink-50 border-t border-pink-100/50">
          <div className="max-w-6xl mx-auto px-6 py-10">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-center md:text-left">
                <span className="text-xl font-bold">
                  <span className="text-pink-500">Балам</span>
                  <span className="text-pink-300">-ай</span>
                </span>
                <p className="text-xs text-gray-400 mt-1">
                  ОФ «Благотворительный фонд поддержки детей-инвалидов БАЛАМ-АЙ» | БИН: 081240003922
                </p>
              </div>
              <div className="flex gap-6 text-sm text-gray-500">
                <a href="#about" className="hover:text-pink-500 transition">О фонде</a>
                <a href="#programs" className="hover:text-pink-500 transition">Программы</a>
                <a href="#stories" className="hover:text-pink-500 transition">Истории</a>
                <a href="#donate" className="hover:text-pink-500 transition">Помочь</a>
              </div>
            </div>
            <div className="border-t border-pink-100/50 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center gap-2 text-xs text-gray-400">
              <span>&copy; 2026 ОФ «Благотворительный фонд поддержки детей-инвалидов БАЛАМ-АЙ»</span>
              <span>Астана, Казахстан</span>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
