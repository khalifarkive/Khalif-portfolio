import {useCallback, useEffect, useRef, useState} from 'react';
import photo01 from '../Photos/images01.jpg';
import photo02 from '../Photos/images02.jpg';
import photo03 from '../Photos/images03.jpg';
import photo04 from '../Photos/images04.jpg';
import photo05 from '../Photos/images05.jpg';
import photo06 from '../Photos/images06.jpg';
import photo07 from '../Photos/images07.jpg';
import photo08 from '../Photos/images08.jpg';
import photo09 from '../Photos/images09.jpg';
import photo10 from '../Photos/images10.jpg';
import photo11 from '../Photos/images11.jpg';
import photo12 from '../Photos/images12.jpg';
import photo13 from '../Photos/images13.jpg';
import photo14 from '../Photos/images14.jpg';
import photo15 from '../Photos/images15.jpg';
import logoWhite from '../Photos/logo_white.png';
import aboutPhoto from '../Photos/me.jpg';

const DELAY = 5500;
const RING_RADIUS = 10;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface SlideItem {
  id: number;
  src: string;
  alt: string;
  plateTitle: string;
}

const SLIDES: SlideItem[] = [
  {id: 1, src: photo01, alt: 'Portrait 01 by khalif.arkive', plateTitle: 'Frame 01'},
  {id: 2, src: photo02, alt: 'Portrait 02 by khalif.arkive', plateTitle: 'Frame 02'},
  {id: 3, src: photo03, alt: 'Portrait 03 by khalif.arkive', plateTitle: 'Frame 03'},
  {id: 4, src: photo04, alt: 'Portrait 04 by khalif.arkive', plateTitle: 'Frame 04'},
  {id: 5, src: photo05, alt: 'Portrait 05 by khalif.arkive', plateTitle: 'Frame 05'},
  {id: 6, src: photo06, alt: 'Portrait 06 by khalif.arkive', plateTitle: 'Frame 06'},
  {id: 7, src: photo07, alt: 'Portrait 07 by khalif.arkive', plateTitle: 'Frame 07'},
  {id: 8, src: photo08, alt: 'Portrait 08 by khalif.arkive', plateTitle: 'Frame 08'},
  {id: 9, src: photo09, alt: 'Portrait 09 by khalif.arkive', plateTitle: 'Frame 09'},
  {id: 10, src: photo10, alt: 'Portrait 10 by khalif.arkive', plateTitle: 'Frame 10'},
  {id: 11, src: photo11, alt: 'Portrait 11 by khalif.arkive', plateTitle: 'Frame 11'},
  {id: 12, src: photo12, alt: 'Portrait 12 by khalif.arkive', plateTitle: 'Frame 12'},
  {id: 13, src: photo13, alt: 'Portrait 13 by khalif.arkive', plateTitle: 'Frame 13'},
  {id: 14, src: photo14, alt: 'Portrait 14 by khalif.arkive', plateTitle: 'Frame 14'},
  {id: 15, src: photo15, alt: 'Portrait 15 by khalif.arkive', plateTitle: 'Frame 15'},
];

function pad(n: number): string {
  return (n < 10 ? '0' : '') + n;
}

export default function App() {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [docHidden, setDocHidden] = useState(false);
  const [loadedIndices, setLoadedIndices] = useState<Set<number>>(() => new Set([0, 1, SLIDES.length - 1]));
  const [readySlides, setReadySlides] = useState<Set<number>>(() => new Set());
  const [failedSlides, setFailedSlides] = useState<Set<number>>(() => new Set());
  const [aboutFailed, setAboutFailed] = useState(false);

  const barRef = useRef<HTMLSpanElement | null>(null);
  const arcRef = useRef<SVGCircleElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const total = SLIDES.length;
  const isActiveReady = readySlides.has(current) || failedSlides.has(current);
  const isActivelyCounting = playing && !docHidden && isActiveReady;

  const markSlideReady = useCallback((index: number) => {
    setReadySlides((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  }, []);

  const setRingProgress = useCallback((fraction: number) => {
    if (arcRef.current) {
      const clamped = Math.min(1, Math.max(0, fraction));
      arcRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - clamped));
    }
  }, []);

  const showSlide = useCallback(
    (index: number) => {
      const next = ((index % total) + total) % total;
      elapsedRef.current = 0;
      lastFrameRef.current = null;
      setRingProgress(0);
      setCurrent(next);
      setLoadedIndices((prev) => {
        const updated = new Set(prev);
        updated.add(next);
        updated.add((next + 1) % total);
        updated.add((next - 1 + total) % total);
        return updated;
      });
    },
    [setRingProgress, total],
  );

  // Radial timer countdown loop — freezes at exact progress on pause/hover and resumes seamlessly
  useEffect(() => {
    if (!isActivelyCounting) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;
      elapsedRef.current += delta;

      if (elapsedRef.current >= DELAY) {
        showSlide(current + 1);
        return;
      }

      setRingProgress(elapsedRef.current / DELAY);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActivelyCounting, current, setRingProgress, showSlide]);

  // Document visibility pause/resume
  useEffect(() => {
    const onVisibility = () => setDocHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowRight') {
        showSlide(current + 1);
      } else if (e.key === 'ArrowLeft') {
        showSlide(current - 1);
      } else if (e.key === ' ' && target && target.tagName !== 'BUTTON' && target.tagName !== 'A') {
        e.preventDefault();
        setPlaying((prev) => !prev);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [current, showSlide]);

  // Top scroll progress line
  useEffect(() => {
    let ticking = false;
    const updateProgress = () => {
      const page = document.documentElement;
      const max = page.scrollHeight - page.clientHeight;
      const fraction = max > 0 ? Math.min(1, Math.max(0, window.pageYOffset / max)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${fraction})`;
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', updateProgress);
    updateProgress();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  const statusLabel = !playing ? 'Paused' : !isActiveReady ? 'Loading' : null;

  return (
    <>
      <header className="site-header">
        <div className="wrap">
          <a className="logo" href="#photos">
            <img className="logo-mark" src={logoWhite} alt="" aria-hidden="true" />
            <span>khalif.arkive</span>
          </a>
          <nav className="site-nav" aria-label="Primary navigation">
            <a href="#photos">Photos</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
        <div className="progress" aria-hidden="true">
          <span ref={barRef} />
        </div>
      </header>

      <main>
        <section
          id="photos"
          className="stage"
          aria-roledescription="carousel"
          aria-label="Selected photographs"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(dx) > 40) {
              showSlide(current + (dx < 0 ? 1 : -1));
            }
            touchStartX.current = null;
          }}
        >
          <div className="slides">
            {SLIDES.map((slide, index) => {
              const isActive = index === current;
              const shouldLoad = loadedIndices.has(index);
              const hasFailed = failedSlides.has(index);

              return (
                <figure
                  key={slide.id}
                  className={`slide${isActive ? ' is-active' : ''}`}
                  aria-hidden={!isActive}
                >
                  {hasFailed ? (
                    <div className="slide-plate" role="img" aria-label={slide.alt}>
                      <span className="slide-plate-index">
                        Plate {pad(slide.id)} / {pad(total)}
                      </span>
                      <div>
                        <div className="slide-plate-caption">{slide.plateTitle}</div>
                        <div className="slide-plate-note">Add {slide.src} to display photograph</div>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={shouldLoad ? slide.src : undefined}
                      alt={slide.alt}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      ref={(el) => {
                        if (el && shouldLoad && el.complete && el.naturalWidth > 0) {
                          markSlideReady(index);
                        }
                      }}
                      onLoad={() => markSlideReady(index)}
                      onError={() => {
                        setFailedSlides((prev) => {
                          const next = new Set(prev);
                          next.add(index);
                          return next;
                        });
                      }}
                    />
                  )}
                </figure>
              );
            })}
          </div>

          <div className="controls">
            <div className="count-group">
              <button
                type="button"
                className={`timer-btn${!isActivelyCounting ? ' is-paused' : ''}`}
                onClick={() => setPlaying((prev) => !prev)}
                aria-label={playing ? 'Pause slideshow timer' : 'Resume slideshow timer'}
                title={playing ? 'Pause auto-advance' : 'Resume auto-advance'}
              >
                <svg className="timer-ring" viewBox="0 0 26 26" aria-hidden="true">
                  <circle className="timer-track" cx="13" cy="13" r={RING_RADIUS} />
                  <circle
                    ref={arcRef}
                    className="timer-arc"
                    cx="13"
                    cy="13"
                    r={RING_RADIUS}
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={RING_CIRCUMFERENCE}
                  />
                  {!playing && <circle className="timer-center-dot" cx="13" cy="13" r="2.2" />}
                </svg>
              </button>

              <span className="count" id="count">
                {pad(current + 1)} / {pad(total)}
              </span>

              {statusLabel && <span className="timer-state">{statusLabel}</span>}
            </div>

            <div className="buttons">
              <button type="button" id="prev" aria-label="Previous photo" onClick={() => showSlide(current - 1)}>
                ←
              </button>
              <button
                type="button"
                id="toggle"
                aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
                onClick={() => setPlaying((prev) => !prev)}
              >
                {playing ? 'Pause' : 'Play'}
              </button>
              <button type="button" id="next" aria-label="Next photo" onClick={() => showSlide(current + 1)}>
                →
              </button>
            </div>
          </div>
        </section>

        <section id="about" className="page-section">
          <div className="wrap about">
            {aboutFailed ? (
              <div className="about-plate" role="img" aria-label="Portrait of khalif.arkive">
                <div className="about-plate-label">khalif.arkive</div>
                <div className="about-plate-sub">Add images/about.jpg for photographer portrait</div>
              </div>
            ) : (
              <img
                src={aboutPhoto}
                alt="Portrait of the photographer, khalif.arkive"
                width={1000}
                height={1000}
                referrerPolicy="no-referrer"
                onError={() => setAboutFailed(true)}
              />
            )}

            <div>
              <h2>About me</h2>
              <p>
                I like to take photos. 
              </p>
              <ul className="facts">
                <li>Based in Kuala Lumpur, available for travel</li>
                <li>Studio and on-location sessions</li>
                <li>Edited photos delivered within two weeks</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="contact" className="page-section contact">
          <div className="wrap">
            <h2>Contact</h2>
            <p className="sub">Tell me who the portrait is for and when you need it.</p>
            <div className="contact-links">
              <a
                className="contact-icon-link"
                href="https://wa.me/60176650287"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message on WhatsApp"
                title="WhatsApp"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                  <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                </svg>
              </a>
              <a
                className="contact-icon-link"
                href="https://www.instagram.com/khalif.arkive/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow khalif.arkive on Instagram"
                title="Instagram"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </a>
            </div>
            <img
              className="contact-logo"
              src={logoWhite}
              alt="khalif.arkive logo"
            />
          </div>
        </section>
      </main>

      <footer className="site-footer">© 2026 khalif.arkive</footer>
    </>
  );
}
