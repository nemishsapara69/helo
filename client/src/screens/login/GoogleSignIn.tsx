import Image from 'next/image';

const startPath = process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN_PATH?.trim();
const controlClass = 'flex min-h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] dark:border-[#8E918F] dark:bg-[#131314] dark:text-[#E3E3E3]';
const font = { fontFamily: 'Google Sans, Arial, sans-serif' };

export function GoogleSignIn({ destination }: { destination: string }) {
  const href = startPath && /^\/api(?:\/[\w-]+)+$/.test(startPath)
    ? `${startPath}?${new URLSearchParams({ next: destination })}`
    : null;
  const label = (
    <>
      <Image src="/brand/google-g.png" width={18} height={18} alt="" unoptimized />
      Continue with Google
    </>
  );

  return (
    <div className="mt-6">
      <div className="mb-4 flex items-center gap-3 text-sm text-muted">
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
        <span>or</span>
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
      </div>
      {href ? (
        <a href={href} className={`${controlClass} hover:bg-neutral-100 dark:hover:bg-neutral-800`} style={font}>
          {label}
        </a>
      ) : (
        <>
          <button type="button" disabled aria-describedby="google-preview-note" className={`${controlClass} cursor-not-allowed`} style={font}>
            {label}
          </button>
          <p id="google-preview-note" className="mt-2 text-center text-xs text-muted">
            Google sign-in is unavailable in this preview.
          </p>
        </>
      )}
    </div>
  );
}
