import Image from 'next/image';
import { assetPath } from '@/lib/assetPath';

interface PlatformScreenshotProps {
  src: string;
  alt: string;
  moduleName: string;
  provenanceTag: string;
  caption: string;
  priority?: boolean;
}

export default function PlatformScreenshot({
  src,
  alt,
  moduleName,
  provenanceTag,
  caption,
  priority = false,
}: PlatformScreenshotProps) {
  return (
    <figure className="overflow-hidden border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)]">
      <div className="platform-frame">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e2c38] bg-[#0d1721] px-4 py-2.5 font-mono text-[11px] text-[#99a8b7]">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#38bdf8]" aria-hidden="true" />
            <span className="uppercase tracking-[0.12em] text-[#e8eef5]">{moduleName}</span>
          </div>
          <span className="border border-[#344554] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[#8bd4a6]">
            {provenanceTag}
          </span>
        </div>
        <div className="relative aspect-[16/10] w-full bg-[#081018]">
          <Image
            src={assetPath(src)}
            alt={alt}
            fill
            priority={priority}
            loading={priority ? undefined : 'eager'}
            sizes="(max-width: 1024px) 100vw, 75vw"
            className="object-cover object-top"
          />
        </div>
      </div>
      <figcaption className="border-t border-[var(--bw-rule)] px-4 py-3 text-xs leading-relaxed text-[var(--bw-charcoal-soft)]">
        <span className="mr-2 font-mono uppercase tracking-[0.1em] text-[var(--bw-olive)]">
          Live Deployment Capture
        </span>
        {caption}
      </figcaption>
    </figure>
  );
}
