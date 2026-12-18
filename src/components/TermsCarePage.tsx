import { ArrowLeft } from 'lucide-react';
import { PageId, SiteConfig } from '../data/catalog';

interface TermsCarePageProps {
  siteConfig: SiteConfig;
  onNavigate: (page: PageId) => void;
}

export function TermsCarePage({ siteConfig, onNavigate }: TermsCarePageProps) {
  const { termsAndCare } = siteConfig.texts;

  return (
    <section className="min-h-[calc(100vh-4.5rem)] bg-[#FAF8F5] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#786E67] transition-colors hover:text-[#1D1917]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Terug naar voorpagina</span>
        </button>

        <div className="mt-4 border-b border-[#E6E0D8] pb-8">
          <h1
            className="whitespace-pre-line font-sans text-2xl font-bold tracking-tight text-[#1D1917] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {termsAndCare.pageTitle}
          </h1>
          <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-[#57504B] sm:text-base">
            {termsAndCare.pageSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
          {/* Bloemverzorging (1. 2. 3.) */}
          <div>
            <h2 className="whitespace-pre-line font-sans text-xl font-bold tracking-tight text-[#5C1B28] sm:text-2xl">
              {termsAndCare.careTitle}
            </h2>
            <ol className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#4A433E]">
              {termsAndCare.careTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="shrink-0 font-semibold text-[#5C1B28] tabular-nums">
                    {idx + 1}.
                  </span>
                  <span className="whitespace-pre-line">{tip}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Algemene Voorwaarden (-) */}
          <div>
            <h2 className="whitespace-pre-line font-sans text-xl font-bold tracking-tight text-[#5C1B28] sm:text-2xl">
              {termsAndCare.termsTitle}
            </h2>
            <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#4A433E]">
              {termsAndCare.termsItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="shrink-0 font-semibold text-[#5C1B28]">
                    -
                  </span>
                  <span className="whitespace-pre-line">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
