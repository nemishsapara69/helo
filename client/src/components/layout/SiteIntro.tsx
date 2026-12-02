import styles from './SiteIntro.module.css';

// Run during HTML parsing, before the browser reaches the page content.
const startIntro = `
  (() => {
    const intro = document.currentScript.previousElementSibling;
    if (typeof intro.showModal !== 'function') return;

    try {
      const key = 'helo:intro-seen';
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
    } catch {
      return;
    }

    intro.showModal();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1200 : 4900;
    setTimeout(() => intro.close(), duration);
  })();
`;

export function SiteIntro() {
  return (
    <>
      <dialog className={styles.intro} aria-label="Say HELO!" suppressHydrationWarning />
      <script dangerouslySetInnerHTML={{ __html: startIntro }} />
    </>
  );
}
