import { ArrowLeft, X } from 'lucide-react';
import { useState } from 'react';
import {
  buildOrderChatUrl,
  isLookbookPhotoUnavailable,
  LookbookPhoto,
  OccasionId,
  PageId,
  SiteConfig,
} from '../data/catalog';
import { MixedConfigurator } from './MixedConfigurator';

interface CollectionPageProps {
  mode: 'trosrozen' | 'mixed' | OccasionId;
  siteConfig: SiteConfig;
  onNavigate: (page: PageId) => void;
  onSubmitOrder: (title: string, message: string) => void;
}

export function CollectionPage({
  mode,
  siteConfig,
  onNavigate,
  onSubmitOrder,
}: CollectionPageProps) {
  const usingWhatsApp = siteConfig.orderChannel !== 'instagram';
  const [lightboxPhoto, setLightboxPhoto] = useState<LookbookPhoto | null>(null);

  const isTrosrozen = mode === 'trosrozen';
  const isBloembasket = mode === 'bloembasket';
  const isMixed = mode === 'mixed';
  const activeOccasion =
    !isTrosrozen && !isMixed
      ? siteConfig.occasions.find((occ) => occ.id === mode)
      : undefined;

  const trosrozenUnavailable =
    isTrosrozen && !siteConfig.availability.trosrozenAvailable;
  const mandenUnavailable =
    isBloembasket && !siteConfig.availability.mandenAvailable;
  const collectionUnavailable = trosrozenUnavailable || mandenUnavailable;
  const collectionUnavailableNote = mandenUnavailable
    ? siteConfig.availability.mandenNote
    : siteConfig.availability.trosrozenNote;
  const occasionDisabled = Boolean(activeOccasion && !activeOccasion.visible);

  const galleryPhotos = siteConfig.lookbookPhotos.filter((photo) => {
    if (photo.category !== mode) return false;
    if (isTrosrozen || isBloembasket) return true;
    return !isLookbookPhotoUnavailable(photo, siteConfig.availability)
      .unavailable;
  });

  const pageTitle = isTrosrozen
    ? siteConfig.texts.pages.trosrozenTitle
    : isMixed
      ? siteConfig.texts.pages.mixedTitle
      : activeOccasion?.title ?? mode;
  const pageDescription = isTrosrozen
    ? siteConfig.texts.pages.trosrozenDescription
    : isMixed
      ? siteConfig.texts.pages.mixedDescription
      : activeOccasion?.description ?? '';

  const buildPhotoMessage = (photo: LookbookPhoto | null): string => {
    if (!photo) return '';
    return [
      `Hoi MIRA Blooms! Ik zag deze creatie bij ${pageTitle} en wil graag iets vergelijkbaars bestellen:`,
      ``,
      `• Voorbeeld: ${photo.title}`,
      `• Details: ${photo.detail}`,
      `• Afhalen op afspraak in Lisserbroek`,
      ``,
      `Wat zijn de mogelijkheden en richtprijs?`,
    ].join('\n');
  };

  const lightboxMessage = buildPhotoMessage(lightboxPhoto);
  const lightboxHref = buildOrderChatUrl(siteConfig, lightboxMessage);

  const handleOrderPhoto = (photo: LookbookPhoto) => {
    onSubmitOrder(photo.title, buildPhotoMessage(photo));
    window.setTimeout(() => setLightboxPhoto(null), 150);
  };

  return (
    <section className="min-h-[calc(100vh-4.5rem)] bg-[#FAF8F5] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#786E67] transition-colors hover:text-[#1D1917]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Terug naar voorpagina</span>
        </button>

        <div className="mt-4 flex flex-col justify-between gap-4 border-b border-[#E6E0D8] pb-8 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1
                className="whitespace-pre-line font-display text-3xl font-medium text-[#1D1917] sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {pageTitle}
              </h1>
              {collectionUnavailable && (
                <span className="whitespace-pre-line rounded-md border border-[#9B3B2B]/25 bg-[#9B3B2B]/10 px-3 py-1 text-xs font-medium text-[#8A3022]">
                  {collectionUnavailableNote}
                </span>
              )}
            </div>
            <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-[#57504B] sm:text-base">
              {pageDescription}
            </p>
          </div>
          {collectionUnavailable && (
            <button
              type="button"
              onClick={() => onNavigate('rozenboeketten')}
              className="shrink-0 rounded-md border border-[#5C1B28] px-4 py-2 text-xs font-medium text-[#5C1B28] transition-colors hover:bg-[#5C1B28] hover:text-[#FAF8F5]"
            >
              Bekijk Rozenboeketten als alternatief
            </button>
          )}
        </div>

        {/* Zelf boeket / mand samenstellen */}
        <MixedConfigurator
          mode={mode}
          siteConfig={siteConfig}
          unavailable={collectionUnavailable}
          unavailableNote={collectionUnavailableNote}
          onNavigate={onNavigate}
          onSubmitOrder={onSubmitOrder}
        />

        {/* Voorbeelden uit deze collectie */}
        <div className="mt-14 border-t border-[#E6E0D8] pt-10">
          <h2 className="font-display text-2xl font-medium text-[#1D1917] sm:text-3xl">
            Voorbeelden uit deze collectie
          </h2>
          <p className="mt-1.5 text-sm text-[#57504B]">
            Klik op een foto om het boeket groter te bekijken of direct een vergelijkbare stijl aan te vragen.
          </p>

          {galleryPhotos.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {galleryPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="group flex flex-col overflow-hidden rounded-lg bg-white text-left"
                >
                  <div className="w-full shrink-0 overflow-hidden bg-[#EDE7DF]">
                    <img
                      src={photo.src}
                      alt={photo.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="w-full whitespace-pre-line break-words px-3 py-2.5 text-xs font-medium leading-snug text-[#1D1917]">
                    {photo.title}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-[#786E67]">
              Er zijn nog geen voorbeeldfoto’s toegevoegd aan deze collectie.
            </p>
          )}
        </div>
      </div>

      {/* Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D1917]/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
        >
          <div className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-lg border border-[#E6E0D8] bg-[#FAF8F5] shadow-2xl md:grid-cols-12">
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Sluiten"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F5]/90 text-[#1D1917] hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="bg-[#1D1917] md:col-span-7">
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-full object-contain md:h-[460px] md:object-cover"
              />
            </div>
            <div className="flex flex-col justify-between p-6 md:col-span-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#786E67]">
                  {lightboxPhoto.categoryLabel}
                </p>
                <h3 className="mt-1.5 whitespace-pre-line font-display text-2xl font-medium text-[#1D1917]">
                  {lightboxPhoto.title}
                </h3>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#57504B]">
                  {lightboxPhoto.detail}
                </p>
              </div>
              {collectionUnavailable ||
              occasionDisabled ||
              isLookbookPhotoUnavailable(lightboxPhoto, siteConfig.availability)
                .unavailable ? (
                <div className="mt-6 rounded-md border border-[#E6E0D8] bg-[#F3EFE9] px-4 py-2.5 text-center text-xs font-medium text-[#786E67]">
                  Momenteel niet beschikbaar
                </div>
              ) : (
                <a
                  href={lightboxHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleOrderPhoto(lightboxPhoto)}
                  className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-[#5C1B28] px-4 py-2.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#46131D]"
                >
                  {usingWhatsApp
                    ? 'Direct aanvragen via WhatsApp'
                    : 'Direct aanvragen via Instagram DM'}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
