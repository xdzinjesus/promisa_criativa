import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import PlushTile from './components/originkit/ui/plush-tile';

const mount = document.querySelector<HTMLElement>('[data-hero-plush]');

function HeroTile({ host, image }: { host: HTMLElement; image: string }) {
  useEffect(() => {
    const canvas = host.querySelector('canvas');
    if (!canvas) return;
    const show = () => { host.dataset.ready = 'true'; };
    const hide = () => { delete host.dataset.ready; };
    const frame = requestAnimationFrame(() => {
      if (canvas.getContext('webgl2')?.isContextLost() === false) show();
    });
    canvas.addEventListener('webglcontextlost', hide);
    canvas.addEventListener('webglcontextrestored', show);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', hide);
      canvas.removeEventListener('webglcontextrestored', show);
      hide();
    };
  }, [host]);

  return (
    <PlushTile
      image={image}
      background="#09080e"
      scale={114}
      fur={{ density: 3 }}
      entrance={{ animate: false }}
      breeze={0}
    />
  );
}

async function renderTile(host: HTMLElement) {
  const image = host.dataset.heroPlush;
  if (!image || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const artwork = new Image();
  artwork.src = image;
  await artwork.decode();

  const initialize = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const probe = document.createElement('canvas').getContext('webgl2', {
      failIfMajorPerformanceCaveat: true,
      powerPreference: 'low-power',
    });
    if (!probe) return;
    probe.getExtension('WEBGL_lose_context')?.loseContext();

    createRoot(host, {
      onUncaughtError: () => { delete host.dataset.ready; },
    }).render(<HeroTile host={host} image={image} />);
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(initialize, { timeout: 800 });
  else requestAnimationFrame(initialize);
}

if (mount) {
  const prepare = () => { void renderTile(mount).catch(() => {}); };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      prepare();
    }, { rootMargin: '160px' });
    observer.observe(mount);
  } else {
    prepare();
  }
}
