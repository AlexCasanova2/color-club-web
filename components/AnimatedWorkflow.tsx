"use client";

import { useEffect, useRef } from "react";
import { gameSteps } from "@/lib/content";
import { LearnMoreLink } from "@/components/DownloadCta";

const wavePath = "M0 30V16C12 6 26 26 42 14C58 2 74 24 88 12C93 8 97 10 100 14V30Z";
const closingWavePath = "M0 0 H100 V10 C88 24 74 4 58 16 C44 27 26 6 12 18 C7 22 3 20 0 16 Z";

// Posición de partida de cada foto antes de encajar en el collage: x, y (px) y giro (grados).
const scatter = [
  [-170, -140, -30],
  [150, -170, 25],
  [-210, 30, 18],
  [190, 50, -22],
  [-140, 180, -15],
  [160, 200, 30],
] as const;

const podium = [
  { name: "Pau", place: 2, votes: "3 votos", height: 150 },
  { name: "Tú", place: 1, votes: "5 votos", height: 220 },
  { name: "Marta", place: 3, votes: "2 votos", height: 110 },
] as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (value: number) => 1 - Math.pow(1 - value, 3);

function Wave({ path, className }: { path: string; className: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 100 30" preserveAspectRatio="none">
      <path d={path} />
    </svg>
  );
}

function ClubArt() {
  return (
    <div className="chapter__art" aria-hidden="true">
      <div className="invite-ticket" data-speed="-0.12" data-rotate="-6">
        <div className="invite-ticket__top">
          <small>Te han invitado</small>
          <strong>Viernes de color</strong>
        </div>
        <div className="invite-ticket__stub">
          <span>AB12CD34</span>
          <span className="invite-ticket__go">→</span>
        </div>
      </div>
      <span className="chapter__avatar chapter__avatar--1" data-speed="-0.3">MA</span>
      <span className="chapter__avatar chapter__avatar--2" data-speed="-0.45">PA</span>
      <span className="chapter__avatar chapter__avatar--3" data-speed="-0.2">JU</span>
      <span className="chapter__avatar chapter__avatar--4" data-speed="-0.55">TÚ</span>
    </div>
  );
}

function ColorArt() {
  return (
    <div className="chapter__art" aria-hidden="true">
      <div className="color-word" data-speed="-0.15">
        <strong>Amarillo limón</strong>
        <span className="color-word__timer">Quedan 3 días</span>
      </div>
      <span className="chapter__chip chapter__chip--1" data-speed="-0.4" data-rotate="18" />
      <span className="chapter__chip chapter__chip--2" data-speed="-0.6" data-rotate="-14" />
      <span className="chapter__chip chapter__chip--3" data-speed="-0.25" data-rotate="22" />
      <span className="chapter__chip chapter__chip--4" data-speed="-0.5" data-rotate="-20" />
    </div>
  );
}

function PhotosArt() {
  return (
    <div className="chapter__art">
      <figure className="collage-card" data-speed="-0.1" data-rotate="4" aria-label="Collage de ejemplo del color Amarillo limón">
        <div className="collage-card__meta" aria-hidden="true">
          <span>Amarillo limón</span>
          <span>Tu collage</span>
        </div>
        <div className="collage-card__grid" aria-hidden="true">
          {scatter.map((_, index) => <span key={index} data-tile={index} />)}
        </div>
        <figcaption className="collage-card__meta collage-card__meta--muted">
          <span>Oculto</span>
          <span>Hasta la votación</span>
        </figcaption>
      </figure>
    </div>
  );
}

function RankingArt() {
  return (
    <div className="chapter__art" aria-hidden="true">
      <div className="podium" data-speed="-0.08">
        {podium.map((entry) => (
          <div key={entry.place} className={entry.place === 1 ? "podium__col podium__col--first" : "podium__col"}>
            <span className="podium__name">{entry.name}</span>
            <div className="podium__bar" data-height={entry.height} style={{ height: entry.height }}>
              <strong>{entry.place}</strong>
              <small>{entry.votes}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const chapters = [
  { tone: "club", label: "El club", word: "Tu club", Art: ClubArt },
  { tone: "color", label: "El color", word: "Amarillo", Art: ColorArt },
  { tone: "photos", label: "Las fotos", word: "2 a 12 fotos", Art: PhotosArt },
  { tone: "ranking", label: "La votación", word: "Ranking", Art: RankingArt },
] as const;

export function AnimatedWorkflow() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const items = Array.from(section.querySelectorAll<HTMLElement>("[data-chapter]"));
    const layers = Array.from(section.querySelectorAll<HTMLElement>("[data-speed]")).map((element) => ({
      element,
      chapter: element.closest<HTMLElement>("[data-chapter]")!,
      speed: Number(element.dataset.speed),
      rotate: Number(element.dataset.rotate ?? 0),
      current: 0,
    }));
    const tiles = Array.from(section.querySelectorAll<HTMLElement>("[data-tile]"));
    const bars = Array.from(section.querySelectorAll<HTMLElement>("[data-height]"));
    const counter = section.querySelector<HTMLElement>("[data-counter]");
    const railFill = section.querySelector<HTMLElement>("[data-rail-fill]");
    const railDots = Array.from(section.querySelectorAll<HTMLElement>("[data-rail-dot]"));
    const list = section.querySelector("ol")!;
    const photos = items[2];
    const ranking = items[3];
    let frame = 0;
    let visible = false;

    function reset() {
      layers.forEach((layer) => { layer.element.style.transform = ""; layer.current = 0; });
      tiles.forEach((tile) => { tile.style.transform = ""; tile.style.opacity = ""; });
      bars.forEach((bar) => { bar.style.height = `${bar.dataset.height}px`; });
      if (counter) counter.textContent = `${tiles.length}/${tiles.length}`;
    }

    function render() {
      frame = 0;
      if (!visible || reduceMotion.matches) return;
      const viewport = window.innerHeight;
      let settled = true;

      layers.forEach((layer) => {
        const box = layer.chapter.getBoundingClientRect();
        const offset = (box.top + box.height / 2 - viewport / 2) / viewport;
        const target = Math.max(-1, Math.min(1, offset));
        layer.current += (target - layer.current) * 0.16;
        if (Math.abs(target - layer.current) > 0.001) settled = false;
        layer.element.style.transform =
          `translate3d(0, ${(layer.current * viewport * layer.speed).toFixed(1)}px, 0) rotate(${(layer.rotate * (1 + layer.current)).toFixed(2)}deg)`;
      });

      const photosProgress = easeOut(clamp((0.85 - photos.getBoundingClientRect().top / viewport) / 0.6));
      let placed = 0;
      tiles.forEach((tile, index) => {
        const progress = clamp(photosProgress * 1.5 - index * 0.09);
        const [x, y, angle] = scatter[index];
        const rest = 1 - progress;
        if (progress > 0.95) placed += 1;
        tile.style.transform = `translate(${x * rest}px, ${y * rest}px) rotate(${angle * rest}deg) scale(${1 + 0.2 * rest})`;
        tile.style.opacity = String(0.3 + 0.7 * progress);
      });
      if (counter) counter.textContent = `${placed}/${tiles.length}`;

      const rankingProgress = easeOut(clamp((0.85 - ranking.getBoundingClientRect().top / viewport) / 0.55));
      bars.forEach((bar, index) => {
        const height = Number(bar.dataset.height);
        bar.style.height = `${30 + (height - 30) * clamp(rankingProgress * 1.4 - index * 0.12)}px`;
      });

      const listBox = list.getBoundingClientRect();
      if (railFill) railFill.style.transform = `scaleY(${clamp((viewport / 2 - listBox.top) / listBox.height)})`;
      railDots.forEach((dot, index) => {
        const box = items[index].getBoundingClientRect();
        dot.toggleAttribute("data-active", box.top < viewport / 2 && box.bottom > viewport / 2);
      });

      if (!settled) frame = requestAnimationFrame(render);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    function onMotionChange() {
      if (reduceMotion.matches) reset();
      else schedule();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    }, { rootMargin: "20% 0px" });
    observer.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduceMotion.addEventListener("change", onMotionChange);
    if (reduceMotion.matches) reset();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduceMotion.removeEventListener("change", onMotionChange);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={sectionRef} className="chapters" aria-labelledby="workflow-title">
      <header className="chapters__head shell">
        <div className="chapters__intro">
          <p className="kicker">Cómo funciona</p>
          <h2 id="workflow-title" tabIndex={-1}>Del club al ranking.</h2>
          <p>Cuatro momentos para entender el juego, de la invitación al podio.</p>
        </div>
        <nav className="chapters__index" aria-label="Pasos del juego">
          {chapters.map(({ tone, label }, index) => (
            <a key={tone} className={`chapters__index-item chapters__index-item--${tone}`} href={`#paso-${gameSteps[index].number}`}>
              <span>{gameSteps[index].number}</span>
              <strong>{label}</strong>
            </a>
          ))}
        </nav>
      </header>

      <div className="chapters__body">
      <div className="chapters__rail" aria-hidden="true">
        <div className="chapters__rail-track">
          <span className="chapters__rail-fill" data-rail-fill />
          {chapters.map((chapter) => <span key={chapter.tone} className="chapters__rail-dot" data-rail-dot />)}
        </div>
      </div>

      <ol className="chapters__list" role="list">
        {chapters.map(({ tone, word, Art }, index) => {
          const step = gameSteps[index];
          return (
            <li key={tone} id={`paso-${step.number}`} className={`chapter chapter--${tone}`} data-chapter>
              <Wave className="chapter__wave" path={wavePath} />
              <div className="chapter__backdrop" aria-hidden="true">
                <span data-speed="0.35">{word}</span>
              </div>
              <div className="chapter__inner shell">
                <div className="chapter__copy" data-speed="0.12">
                  <span className="chapter__number">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  {tone === "photos" && <span className="chapter__counter" aria-hidden="true" data-counter>6/6</span>}
                </div>
                <Art />
              </div>
            </li>
          );
        })}
      </ol>
      </div>

      <Wave className="chapters__closing" path={closingWavePath} />
      <div className="chapters__more shell">
        <LearnMoreLink />
      </div>
    </section>
  );
}
