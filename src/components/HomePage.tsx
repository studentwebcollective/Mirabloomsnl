import { Check, ChevronLeft, ChevronRight, Plus, Quote, X } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import { PageId, SiteConfig } from '../data/catalog';
import { AboutStoryBlock } from './AboutSection';

interface HomePageProps {
  siteConfig: SiteConfig;
  onNavigate: (page: PageId) => void;
  onAddReview: (author: string, occasion: string, text: string) => Promise<void>;
}

export function HomePage({
  siteConfig,
  onNavigate,
  onAddReview,
}: HomePageProps) {
  const reviewsScrollRef = useRef<HTMLDivElement>(null);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewOccasion, setReviewOccasion] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewThankYou, setReviewThankYou] = useState(false);

  const scrollReviews = (dir: -1 | 1) => {
    const el = reviewsScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewText.trim()) return;
    setReviewError(null);
    setReviewSubmitting(true);
    try {
      await onAddReview(
        reviewAuthor.trim(),
        reviewOccasion.trim(),
        reviewText.trim()
      );
      setReviewAuthor('');
      setReviewOccasion('');
      setReviewText('');
      setReviewFormOpen(false);
      setReviewThankYou(true);
      window.setTimeout(() => setReviewThankYou(false), 4500);
    } catch {
      setReviewError(
        'Kon je review niet plaatsen. Probeer het over een moment opnieuw.'
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <>
      <section className="bg-[#F3EFE9] px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center">
          {/* Centered Editorial Header */}
          <div className="max-w-2xl text-center">
            <h1 className="font-display text-5xl font-medium tracking-tight text-[#1D1917] sm:text-6xl lg:text-7xl">
              {siteConfig.texts.brandTitle}{' '}
              <span className="italic font-normal">
                {siteConfig.texts.brandTitleItalic}
              </span>
            </h1>
            <p className="mt-3 text-base text-[#57504B] sm:text-lg">
              {siteConfig.heroSubtitle}
            </p>

            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={() => onNavigate('rozenboeketten')}
                className="inline-flex items-center justify-center rounded-md bg-[#5C1B28] px-7 py-3.5 text-xs font-medium uppercase tracking-widest text-[#FAF8F5] transition-colors duration-150 hover:bg-[#46131D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C1B28] focus-visible:ring-offset-2"
              >
                {siteConfig.heroCtaLabel}
              </button>
            </div>
          </div>

          {/* Category Photo Frames (inclusief ingeschakelde seizoenscollecties) */}
          <div className="mt-12 w-full sm:mt-14 lg:mt-16">
            {(() => {
              const allHomepageCards: {
                id: string;
                targetPage: PageId;
                label: string;
                sublabel: string;
                imageSrc: string;
              }[] = [
                ...siteConfig.homepageCards.map((card) => ({
                  id: card.id,
                  targetPage: card.targetPage as PageId,
                  label: card.label,
                  sublabel: card.sublabel,
                  imageSrc: card.imageSrc,
                })),
                ...siteConfig.occasions
                  .filter((occ) => occ.visible)
                  .map((occ) => ({
                    id: `home-occ-${occ.id}`,
                    targetPage: occ.id as PageId,
                    label: occ.title,
                    sublabel: occ.subtitle,
                    imageSrc: occ.imageSrc,
                  })),
              ];

              return (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5 lg:gap-6">
                  {allHomepageCards.map((card, index) => {
                    const isLastOddMobile =
                      allHomepageCards.length % 2 === 1 &&
                      index === allHomepageCards.length - 1;
                    const isTrosrozenUnavailable =
                      card.targetPage === 'trosrozen' &&
                      !siteConfig.availability.trosrozenAvailable;

                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => onNavigate(card.targetPage)}
                        className={`group flex flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C1B28] focus-visible:ring-offset-4 ${
                          isLastOddMobile ? 'col-span-2 sm:col-span-1' : ''
                        }`}
                      >
                        <div className="relative w-full overflow-hidden rounded-lg bg-[#EDE7DF] transition-transform duration-300 group-hover:-translate-y-1.5">
                          <img
                            src={card.imageSrc}
                            alt={card.label}
                            referrerPolicy="no-referrer"
                            className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>

                        <div className="mt-3 px-0.5 text-center">
                          <span className="block font-display text-xl font-medium text-[#1D1917] transition-colors group-hover:text-[#5C1B28] sm:text-2xl">
                            {card.label}
                          </span>
                          {isTrosrozenUnavailable ? (
                            <span className="mt-0.5 block text-xs font-medium text-[#8A4A3D]">
                              Momenteel niet beschikbaar
                            </span>
                          ) : (
                            <span className="mt-0.5 block text-xs text-[#786E67]">
                              {card.sublabel}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      {/* Kind words from you — Reviews bar (klanten kunnen zelf review plaatsen) */}
      <section className="border-t border-[#E6E0D8] bg-[#FAF8F5] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-medium italic text-[#1D1917] sm:text-4xl">
                {siteConfig.texts.reviewsHeading}
              </h2>
              <p className="mt-1 text-sm text-[#57504B]">
                {siteConfig.texts.reviewsSubheading}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReviewFormOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#5C1B28] bg-white px-3.5 py-2 text-xs font-medium text-[#5C1B28] transition-colors hover:bg-[#5C1B28] hover:text-[#FAF8F5]"
              >
                {reviewFormOpen ? (
                  <>
                    <X className="h-3.5 w-3.5" />
                    <span>Sluiten</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Review plaatsen</span>
                  </>
                )}
              </button>

              {siteConfig.reviews.length > 0 && (
                <div className="hidden items-center gap-2 sm:flex">
                  <button
                    type="button"
                    onClick={() => scrollReviews(-1)}
                    aria-label="Vorige reviews"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4CBC0] bg-white text-[#1D1917] transition-colors hover:bg-[#F3EFE9]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollReviews(1)}
                    aria-label="Volgende reviews"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4CBC0] bg-white text-[#1D1917] transition-colors hover:bg-[#F3EFE9]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {reviewThankYou && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#2F5D3A]/25 bg-[#2F5D3A]/10 px-4 py-2 text-xs font-medium text-[#2F5D3A]">
              <Check className="h-4 w-4" />
              <span>Bedankt! Jouw lieve woorden staan nu op de website.</span>
            </div>
          )}

          {reviewFormOpen && (
            <form
              onSubmit={handleSubmitReview}
              className="mt-5 rounded-lg border border-[#E6E0D8] bg-white p-5 sm:p-6"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#57504B]">
                Deel jouw ervaring met MIRA Blooms
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="review-author"
                    className="block text-xs font-medium text-[#57504B]"
                  >
                    Jouw naam *
                  </label>
                  <input
                    id="review-author"
                    type="text"
                    required
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="Bijv. Sarah"
                    className="mt-1.5 h-11 w-full min-w-0 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3.5 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                  />
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="review-occasion"
                    className="block text-xs font-medium text-[#57504B]"
                  >
                    Boeket / gelegenheid (optioneel)
                  </label>
                  <input
                    id="review-occasion"
                    type="text"
                    value={reviewOccasion}
                    onChange={(e) => setReviewOccasion(e.target.value)}
                    placeholder="Bijv. Rozenboeket of Bloemenmand"
                    className="mt-1.5 h-11 w-full min-w-0 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3.5 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                  />
                </div>
              </div>
              <div className="mt-4 min-w-0">
                <label
                  htmlFor="review-text"
                  className="block text-xs font-medium text-[#57504B]"
                >
                  Jouw bericht *
                </label>
                <textarea
                  id="review-text"
                  rows={3}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Schrijf hier wat je van het boeket vond..."
                  className="mt-1.5 w-full min-w-0 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] p-3.5 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                />
              </div>
              {reviewError && (
                <p className="mt-3 text-xs text-[#9B3B2B]">{reviewError}</p>
              )}
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="inline-flex items-center justify-center rounded-md bg-[#5C1B28] px-5 py-2.5 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#46131D] disabled:opacity-60"
                >
                  {reviewSubmitting ? 'Bezig met plaatsen...' : 'Plaats review'}
                </button>
              </div>
            </form>
          )}

          {siteConfig.reviews.length > 0 && (
            <div
              ref={reviewsScrollRef}
              className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
            >
              {siteConfig.reviews.map((review) => (
                <blockquote
                  key={review.id}
                  className="w-[82vw] max-w-sm shrink-0 snap-start rounded-lg border border-[#E6E0D8] bg-white p-5 sm:w-80"
                >
                  <Quote className="h-4 w-4 text-[#5C1B28]/50" />
                  <p className="mt-3 text-sm leading-relaxed text-[#1D1917]">
                    “{review.text}”
                  </p>
                  <footer className="mt-4 border-t border-[#F0EAE2] pt-3 text-xs">
                    <span className="font-semibold text-[#1D1917]">
                      {review.author}
                    </span>
                    {review.occasion && (
                      <span className="text-[#786E67]"> · {review.occasion}</span>
                    )}
                  </footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Het verhaal achter MIRA Blooms directly at the bottom of the homepage */}
      <section className="border-t border-[#E6E0D8] bg-[#F3EFE9]/70 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AboutStoryBlock
            siteConfig={siteConfig}
            onNavigate={onNavigate}
            showPortfolioLink
          />
        </div>
      </section>
    </>
  );
}
