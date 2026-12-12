import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import ContactForm from '@/components/contact/ContactForm';
import { SITE_CONFIG } from '@/data/site';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Connect with BridgeWatch for civil engineering research partnerships, infrastructure data governance discussions, and technical collaboration.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
      <header className="max-w-3xl border-b border-[var(--bw-rule)] pb-12">
        <div className="eyebrow-label">07 · Enquiries &amp; Technical Dialogue</div>
        <h1 className="mt-4 font-serif text-5xl leading-tight">
          Collaborate on engineering research and infrastructure tools.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--bw-charcoal-soft)]">
          We welcome conversations around civil and structural engineering research, Nepal SRN dataset verification, reproducible SHM benchmarking, academic exchange, and technical software development.
        </p>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-6 sm:p-8 lg:col-span-8">
          <ContactForm />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--bw-olive)]">
              Verified Public Channels
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
              No synthetic studio email or physical street address is invented here. Public technical collaboration takes place transparently through the BridgeWatch repository and live deployment.
            </p>
            <div className="mt-5 space-y-3">
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-4 py-3 font-mono text-xs hover:border-[var(--bw-charcoal)]"
              >
                <span>GitHub · BridgeWatch</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={SITE_CONFIG.livePlatformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-4 py-3 font-mono text-xs hover:border-[var(--bw-charcoal)]"
              >
                <span>Live Platform · Vercel</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--bw-olive)]">
              Enquiry Topics
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--bw-charcoal-soft)]">
              <li>· Engineering collaboration &amp; datasets</li>
              <li>· University &amp; academic research partnerships</li>
              <li>· Structural mechanics &amp; SHM methodology review</li>
              <li>· Open-source software architecture enquiries</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
