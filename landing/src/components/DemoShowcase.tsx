import { useEffect, useRef, useState } from 'react';
import { useReveal } from '../motion/reveal';
import './DemoShowcase.css';

const POSTER = '/assets/dashboard.webp';
const VIDEO = '/assets/nursyte-launch.mp4';

export default function DemoShowcase() {
  // Quiet entrance (this frame will hold the product video): the stacked layers settle one after
  // the other behind the screen, which rises last.
  const ref = useReveal<HTMLElement>((scene, root) => {
    scene(root, 'top 85%')
      .rise(root.querySelectorAll('.demo__layer--3, .demo__layer--2, .demo__layer--1'), 0, { y: 24, duration: 0.9, stagger: 0.08 })
      .block(root.querySelector('.demo__screen'), 0.12, { y: 40, duration: 1 });
  });

  // Product film: the former still stays underneath as poster/fallback. The video is only fetched
  // once the page has loaded and the frame approaches the viewport, fades in when it really plays,
  // and pauses off-screen. Reduced motion (or no autoplay / no video support) = the still image.
  const screenRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let visible = false;
    let pageLoaded = document.readyState === 'complete';
    const sync = () => {
      if (visible && pageLoaded) setLoad(true);
      const video = videoRef.current;
      if (!video || !video.currentSrc) return;
      if (visible) video.play().catch(() => {});
      else video.pause();
    };
    const onLoad = () => {
      pageLoaded = true;
      sync();
    };
    if (!pageLoaded) window.addEventListener('load', onLoad, { once: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(screen);
    return () => {
      io.disconnect();
      window.removeEventListener('load', onLoad);
    };
  }, []);

  return (
    <section className="demo" aria-label="Product preview" ref={ref}>
      <img className="demo__bg" src="/assets/bg-faint.png" alt="" aria-hidden />
      <div className="demo__stack">
        <div className="demo__layer demo__layer--3" aria-hidden />
        <div className="demo__layer demo__layer--2" aria-hidden />
        <div className="demo__layer demo__layer--1" aria-hidden />
        <div className={`demo__screen${playing ? ' is-playing' : ''}`} ref={screenRef}>
          <img
            className="demo__poster"
            src={POSTER}
            loading="lazy"
            decoding="async"
            alt={playing ? '' : 'Nursyte sign-in screen'}
            width={1016}
            height={617}
          />
          {load && (
            <video
              className="demo__video"
              ref={(el) => {
                videoRef.current = el;
                if (el) {
                  el.muted = true;
                  el.defaultMuted = true;
                }
              }}
              src={VIDEO}
              poster={POSTER}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              aria-label="Nursyte product film: from research question to results"
              onPlaying={() => setPlaying(true)}
            />
          )}
        </div>
      </div>
    </section>
  );
}
