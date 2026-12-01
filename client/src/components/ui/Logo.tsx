import Image from 'next/image';

export function LogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <Image
      src="/brand/logo.png"
      width={540}
      height={650}
      unoptimized
      alt=""
      className={`rounded-md bg-[#f8f7f0] object-contain p-0.5 ${className}`}
    />
  );
}
