import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import {
  buildOrderChatUrl,
  formatDutchDateLabel,
  PageId,
  SiteConfig,
} from '../data/catalog';
import { PickupDatePicker } from './PickupDatePicker';

interface WeddingSectionProps {
  siteConfig: SiteConfig;
  onNavigate: (page: PageId) => void;
  onSubmitOrder: (title: string, message: string) => void;
}

const OCCASION_TYPES = [
  'Bruidsboeket',
  'Corsages',
  'Trouwauto decoratie',
  'Tafeldecoratie & bloemstukken',
  'Nikah / Verlovingsboeket',
  'Speciale gelegenheid / diner',
];

export function WeddingSection({
  siteConfig,
  onNavigate,
  onSubmitOrder,
}: WeddingSectionProps) {
  const [name, setName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [dateError, setDateError] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([
    'Bruidsboeket',
  ]);
  const [colorStyle, setColorStyle] = useState('');
  const [budget, setBudget] = useState('€250 – €500');
  const [notes, setNotes] = useState('');

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  };

  const buildInquiryMessage = () => {
    const lines = [
      `Hoi MIRA Blooms! Ik wil graag een vrijblijvende aanvraag doen voor bruids- of gelegenheidsbloemwerk:`,
      ``,
      `• Naam: ${name.trim() || 'Niet ingevuld'}`,
      `• Datum gelegenheid: ${
        eventDate ? formatDutchDateLabel(eventDate) : 'Nog te bepalen'
      }`,
      `• Type bloemwerk: ${
        selectedTypes.length > 0 ? selectedTypes.join(', ') : 'In overleg'
      }`,
      `• Kleurenpalet / stijl: ${colorStyle.trim() || 'In overleg'}`,
      `• Richtbudget: ${budget}`,
    ];

    if (notes.trim()) {
      lines.push(`• Wensen / toelichting: ${notes.trim()}`);
    }

    lines.push(
      ``,
      `Ik stuur in dit gesprek eventueel ook graag mijn inspiratiefoto’s mee!`
    );
    return lines.join('\n');
  };

  const inquiryMessage = buildInquiryMessage();
  const inquiryHref = buildOrderChatUrl(siteConfig, inquiryMessage);
  const usingWhatsApp = siteConfig.orderChannel !== 'instagram';

  return (
    <section
      id="bruiloften"
      className="min-h-[calc(100vh-4.5rem)] bg-[#FAF8F5] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            className="whitespace-pre-line font-display text-3xl font-medium text-[#1D1917] sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            {siteConfig.texts.pages.bruiloftenTitle}
          </h1>
          <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-[#57504B] sm:text-base">
            {siteConfig.texts.pages.bruiloftenDescription}
          </p>
        </div>

        {/* Bovenaan: Offerte & Aanvraag Formulier */}
        <div className="mt-8">
          <div className="mx-auto max-w-3xl rounded-lg border border-[#E6E0D8] bg-white p-6 sm:p-8">
            <h2 className="whitespace-pre-line font-display text-2xl font-medium text-[#1D1917]">
              {siteConfig.texts.pages.bruiloftenFormTitle}
            </h2>
            <p className="mt-1.5 whitespace-pre-line text-sm text-[#57504B]">
              {siteConfig.texts.pages.bruiloftenFormDescription}
            </p>

            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="wedding-name"
                    className="block text-xs font-medium uppercase tracking-wider text-[#57504B]"
                  >
                    Jouw naam
                  </label>
                  <input
                    id="wedding-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Bijv. Amira"
                    className="mt-2 h-11 w-full min-w-0 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3.5 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                  />
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="wedding-date"
                    className="block text-xs font-medium uppercase tracking-wider text-[#57504B]"
                  >
                    Datum gelegenheid <span className="text-[#9B3B2B]">*</span>
                  </label>
                  <div className="mt-2">
                    <PickupDatePicker
                      id="wedding-date"
                      value={eventDate}
                      onChange={(val) => {
                        setEventDate(val);
                        if (val) setDateError(false);
                      }}
                      blockedDates={siteConfig.availability.blockedDates}
                      hasError={dateError}
                    />
                  </div>
                  {dateError && (
                    <p className="mt-1.5 text-xs font-medium text-[#9B3B2B]">
                      Kies eerst de datum van de gelegenheid.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium uppercase tracking-wider text-[#57504B]">
                  Waar ben je naar op zoek?
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {OCCASION_TYPES.map((type) => {
                    const active = selectedTypes.includes(type);
                    return (
                      <label
                        key={type}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-sm transition-colors ${
                          active
                            ? 'border-[#5C1B28] bg-[#5C1B28]/5 text-[#1D1917]'
                            : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#57504B]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() => toggleType(type)}
                          className="h-4 w-4 shrink-0 accent-[#5C1B28]"
                        />
                        <span>{type}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="wedding-colors"
                    className="block text-xs font-medium uppercase tracking-wider text-[#57504B]"
                  >
                    Kleuren &amp; bloemstijl
                  </label>
                  <input
                    id="wedding-colors"
                    type="text"
                    value={colorStyle}
                    onChange={(e) => setColorStyle(e.target.value)}
                    placeholder="Bijv. ivoorwit, blush & eucalyptus"
                    className="mt-2 h-11 w-full min-w-0 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3.5 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                  />
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="wedding-budget"
                    className="block text-xs font-medium uppercase tracking-wider text-[#57504B]"
                  >
                    Richtbudget
                  </label>
                  <select
                    id="wedding-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="mt-2 h-11 w-full min-w-0 appearance-none rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3.5 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                  >
                    <option>€150 – €250</option>
                    <option>€250 – €500</option>
                    <option>€500 – €900</option>
                    <option>€900+ (volledige aankleding)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="wedding-notes"
                  className="block text-xs font-medium uppercase tracking-wider text-[#57504B]"
                >
                  Wensen, aantallen of inspiratiefoto’s
                </label>
                <textarea
                  id="wedding-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Vertel iets over het aantal tafels, het gewenste bruidsboeket of geef aan dat je foto’s wilt sturen via WhatsApp."
                  className="mt-2 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                />
              </div>
            </div>

            <a
              href={inquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!eventDate.trim()) {
                  e.preventDefault();
                  setDateError(true);
                  const el = document.getElementById('wedding-date');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  el?.focus();
                  return;
                }
                setDateError(false);
                onSubmitOrder('Aanvraag Bruiloft & Events', inquiryMessage);
              }}
              className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-[#5C1B28] px-5 py-3.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#46131D]"
            >
              {usingWhatsApp ? 'Direct naar WhatsApp' : 'Direct naar Instagram DM'}
            </a>
            {dateError && (
              <p className="mt-2 text-center text-xs font-medium text-[#9B3B2B]">
                Vul eerst de datum van de gelegenheid in om je aanvraag te versturen.
              </p>
            )}
          </div>
        </div>

        {/* Daaronder: Voorbeeldfoto's Bruiloften & Trouwauto Decoratie */}
        <div className="mt-14 border-t border-[#E6E0D8] pt-10">
          <h2 className="font-display text-2xl font-medium text-[#1D1917] sm:text-3xl">
            Voorbeelden uit deze collectie
          </h2>
          <p className="mt-1.5 text-sm text-[#57504B]">
            Een indruk van eerder bruidsbloemwerk, bruidsboeketten en trouwauto-decoraties.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {siteConfig.weddingGallery.map((photo, idx) => (
              <figure
                key={`${photo.src}-${idx}`}
                className="flex flex-col overflow-hidden rounded-lg bg-[#EDE7DF]"
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/5] w-full shrink-0 object-cover"
                />
                <figcaption className="flex-1 whitespace-pre-line break-words bg-white px-3 py-2.5 text-xs font-medium leading-snug text-[#57504B]">
                  {photo.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
