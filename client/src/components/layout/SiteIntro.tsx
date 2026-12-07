import styles from './SiteIntro.module.css';

// Run during HTML parsing, before the browser reaches the page content.
const startIntro = `
  (() => {
    const intro = document.currentScript.previousElementSibling;
    if (typeof intro.show !== 'function') return;

    const navigation = performance.getEntriesByType('navigation')[0];
    const type = navigation?.type ?? performance.navigation?.type;
    if (type !== undefined && type !== 'navigate' && type !== 0) return;

    // This is decorative branding only. Keep the page interactive while it plays;
    // showModal() makes the rest of the document inert and blocks every control.
    intro.show();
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
