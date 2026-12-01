import Image from 'next/image';

export function LogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current mask-[url(/brand/waving-mascot.svg)] mask-contain mask-center mask-no-repeat ${className}`}
    />
  );
}

export function LogoWordmark({ className = 'h-6 w-auto' }: { className?: string }) {
  return (
    <Image
      src="/brand/helo-wordmark.svg"
      width={1200}
      height={380}
      alt="Helo"
      className={className}
    />
  );
}
