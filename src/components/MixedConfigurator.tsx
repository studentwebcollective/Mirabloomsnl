import { useEffect, useState } from 'react';
import {
  buildOrderChatUrl,
  containsUnavailableFlowerRequest,
  formatDutchDateLabel,
  formatEuro,
  formatRibbonStyleLabel,
  OccasionId,
  PageId,
  RibbonFontStyle,
  SiteConfig,
} from '../data/catalog';
import { PickupDatePicker } from './PickupDatePicker';

export type ConfiguratorMode = 'trosrozen' | 'mixed' | OccasionId;

interface MixedConfiguratorProps {
  mode: ConfiguratorMode;
  siteConfig: SiteConfig;
  unavailable?: boolean;
  unavailableNote?: string;
  onNavigate?: (page: PageId) => void;
  onSubmitOrder: (title: string, message: string) => void;
}

interface ModeCopy {
  heading: string;
  subtitle: string;
  orderTitle: string;
  notesLabel: string;
  notesPlaceholder: string;
}

const MODE_COPY: Record<ConfiguratorMode, ModeCopy> = {
  trosrozen: {
    heading: 'Stel je eigen Trosrozen boeket samen',
    subtitle:
      'Kies je richtbudget, schrijf jouw kleurstijl en soorten rozen op en voeg eventueel een lint, sluier of gipskruid-naam toe.',
    orderTitle: 'Eigen Trosrozen Boeket',
    notesLabel: '2. Kleurstijl, soorten rozen & jouw wensen',
    notesPlaceholder:
      'Bijv. crème & blush trosrozen, wit & zachtroze, kleur papier (wit, zwart of linnen) en gelegenheid...',
  },
  mixed: {
    heading: 'Stel je eigen Mixed Bouquet samen',
    subtitle:
      'Kies je richtbudget, typ zelf welke kleuren en bloemen je mooi vindt en voeg eventueel persoonlijke extra’s toe.',
    orderTitle: 'Eigen Mixed Bouquet',
    notesLabel: '2. Kleurstijl, soorten rozen & bloemwensen',
    notesPlaceholder:
      'Bijv. pastel roze & wit, graag lelies of tuinrozen erin, kleur papier en gelegenheid...',
  },
  bloembasket: {
    heading: 'Stel je eigen Bloembasket samen',
    subtitle:
      'Kies je richtbudget, geef jouw gewenste kleuren of tinten door en maak de mand persoonlijk af met een lint of sluier.',
    orderTitle: 'Eigen Bloembasket',
    notesLabel: '2. Kies kleuren / tinten & jouw wensen',
    notesPlaceholder:
      'Bijv. wit en crème, wit en groen, zachtroze tinten, en voor welke gelegenheid (zoals kraamcadeau of verjaardag)...',
  },
  eidbloemen: {
    heading: 'Stel je eigen Eid Bloemen samen',
    subtitle:
      'Kies je richtbudget en schrijf vrijuit wat je wilt: een boeket of bloemenmand, gewenste kleuren en eventueel tekst voor op het lint.',
    orderTitle: 'Eigen Eid Bloemen',
    notesLabel: '2. Kleuren / tinten & jouw wensen',
    notesPlaceholder:
      'Bijv. een boeket of bloemenmand in wit & crème of pastel tinten, met Eid Mubarak op het lint...',
  },
  moederdag: {
    heading: 'Stel je eigen Moederdag Bloemen samen',
    subtitle:
      'Kies je richtbudget en schrijf vrijuit wat je wilt: een boeket of bloemenmand, favoriete kleuren en persoonlijke boodschap.',
    orderTitle: 'Eigen Moederdag Bloemen',
    notesLabel: '2. Kleuren / tinten & jouw wensen',
    notesPlaceholder:
      'Bijv. een boeket of bloemenmand in zachtroze, wit & crème of pastel tinten voor mama...',
  },
  valentijnsdag: {
    heading: 'Stel je eigen Valentijnsdagbloemen samen',
    subtitle:
      'Kies je richtbudget, schrijf jouw kleur- en bloemwensen op en maak het boeket compleet met lint, sluier of initialen.',
    orderTitle: 'Eigen Valentijnsdagbloemen',
    notesLabel: '2. Kleurstijl, soorten rozen & jouw wensen',
    notesPlaceholder:
      'Bijv. dieprode rozen in wit of zwart papier, rood & blush, of een bloemenmand...',
  },
};

export function MixedConfigurator({
  mode,
  siteConfig,
  unavailable = false,
  unavailableNote,
  onNavigate,
  onSubmitOrder,
}: MixedConfiguratorProps) {
  const priceConfig = siteConfig.prices;
  const usingWhatsApp = siteConfig.orderChannel !== 'instagram';
  const copy = MODE_COPY[mode];

  const activeOccasion = siteConfig.occasions.find((o) => o.id === mode);
  const minBudget =
    mode === 'trosrozen'
      ? priceConfig.startingPrices.trosrozen || 55
      : mode === 'bloembasket'
        ? activeOccasion?.startingPrice || priceConfig.startingPrices.manden || 75
        : activeOccasion?.startingPrice || priceConfig.startingPrices.mixed || 55;

  const budgetPresets =
    mode === 'valentijnsdag'
      ? [minBudget, minBudget + 30, minBudget + 60, minBudget + 110]
      : [minBudget, minBudget + 20, minBudget + 40, minBudget + 70];

  const [selectedBudget, setSelectedBudget] = useState<number | 'custom'>(
    budgetPresets[1] ?? minBudget
  );
  const [customBudgetInput, setCustomBudgetInput] = useState(
    String(budgetPresets[1] ?? minBudget)
  );
  const [pickupDate, setPickupDate] = useState('');
  const [dateError, setDateError] = useState(false);
  const [addLint, setAddLint] = useState(false);
  const [lintText, setLintText] = useState('');
  const [lintFontStyle, setLintFontStyle] =
    useState<RibbonFontStyle>('sierletters');
  const [addSluier, setAddSluier] = useState(false);
  const [sluierText, setSluierText] = useState('');
  const [addGipsNaam, setAddGipsNaam] = useState(false);
  const [gipsNaamText, setGipsNaamText] = useState('');
  const [freeNotes, setFreeNotes] = useState('');

  useEffect(() => {
    const nextOcc = siteConfig.occasions.find((o) => o.id === mode);
    const nextMin =
      mode === 'trosrozen'
        ? priceConfig.startingPrices.trosrozen || 55
        : mode === 'bloembasket'
          ? nextOcc?.startingPrice || priceConfig.startingPrices.manden || 75
          : nextOcc?.startingPrice || priceConfig.startingPrices.mixed || 55;
    const nextSecond =
      mode === 'valentijnsdag' ? nextMin + 30 : nextMin + 20;

    setSelectedBudget(nextSecond);
    setCustomBudgetInput(String(nextSecond));
    setPickupDate('');
    setAddLint(false);
    setLintText('');
    setLintFontStyle('sierletters');
    setAddSluier(false);
    setSluierText('');
    setAddGipsNaam(false);
    setGipsNaamText('');
    setFreeNotes('');
  }, [
    mode,
    priceConfig.startingPrices.manden,
    priceConfig.startingPrices.mixed,
    priceConfig.startingPrices.trosrozen,
    siteConfig.occasions,
  ]);

  const parsedCustom = Number(customBudgetInput);
  const activeBudget =
    selectedBudget === 'custom'
      ? Number.isFinite(parsedCustom) && parsedCustom >= minBudget
        ? parsedCustom
        : minBudget
      : selectedBudget;

  const extrasTotal =
    (addLint ? priceConfig.extrasWithBouquet.lint : 0) +
    (addSluier ? priceConfig.extrasWithBouquet.sluier : 0) +
    (addGipsNaam ? priceConfig.extrasWithBouquet.gipsnaam : 0);

  const totalEstimate = activeBudget + extrasTotal;

  const buildOrderMessage = () => {
    const lines: string[] = [
      `Hoi MIRA Blooms! Ik wil graag een ${copy.orderTitle} aanvragen:`,
      ``,
      `• Richtbudget: ${formatEuro(activeBudget)}`,
    ];
    if (addLint) {
      lines.push(
        `• Extra: Gepersonaliseerd lint (+${formatEuro(
          priceConfig.extrasWithBouquet.lint
        )})${lintText.trim() ? ` — tekst: "${lintText.trim()}"` : ''} — lettertype: ${formatRibbonStyleLabel(lintFontStyle)}`
      );
    }
    if (addSluier) {
      lines.push(
        `• Extra: Sluier / veil (+${formatEuro(
          priceConfig.extrasWithBouquet.sluier
        )})${sluierText.trim() ? ` — tekst: "${sluierText.trim()}"` : ''}`
      );
    }
    if (addGipsNaam) {
      lines.push(
        `• Extra: Letter / naam in gipskruid (+${formatEuro(
          priceConfig.extrasWithBouquet.gipsnaam
        )})${gipsNaamText.trim() ? ` — "${gipsNaamText.trim()}"` : ''}`
      );
    }
    if (extrasTotal > 0) {
      lines.push(`• Richtprijs totaal: ${formatEuro(totalEstimate)}`);
    }
    if (pickupDate.trim()) {
      lines.push(
        `• Gewenste afhaaldatum (Lisserbroek): ${formatDutchDateLabel(pickupDate.trim())}`
      );
    }
    if (freeNotes.trim()) {
      lines.push(``, `Mijn wensen (kleuren & bloemen):`, freeNotes.trim());
    }
    return lines.join('\n');
  };

  const isCollectionDisabled =
    unavailable || (activeOccasion ? !activeOccasion.visible : false);
  const unavailableFlowerError = containsUnavailableFlowerRequest(
    freeNotes,
    siteConfig.availability
  );
  const orderBlocked = isCollectionDisabled || Boolean(unavailableFlowerError);

  const orderMessage = buildOrderMessage();
  const orderHref = buildOrderChatUrl(siteConfig, orderMessage);

  return (
    <div className="mt-8 rounded-lg border border-[#E6E0D8] bg-white p-5 sm:p-8">
      <div className="border-b border-[#E6E0D8] pb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-[#786E67]">
          Zelf samenstellen
        </p>
        <h2 className="mt-1 font-display text-2xl font-medium text-[#1D1917] sm:text-3xl">
          {copy.heading}
        </h2>
        <p className="mt-1 text-sm text-[#57504B]">{copy.subtitle}</p>
      </div>

      {isCollectionDisabled && (
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-md border border-[#9B3B2B]/25 bg-[#9B3B2B]/10 p-4 sm:flex-row sm:items-center">
          <p className="whitespace-pre-line text-xs font-medium text-[#8A3022] sm:text-sm">
            {unavailableNote || 'Momenteel niet beschikbaar'} — bekijk hieronder alvast eerdere creaties of kies voor Rozenboeketten.
          </p>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('rozenboeketten')}
              className="shrink-0 rounded-md border border-[#5C1B28] bg-white px-3.5 py-2 text-xs font-medium text-[#5C1B28] transition-colors hover:bg-[#5C1B28] hover:text-white"
            >
              Bekijk Rozenboeketten
            </button>
          )}
        </div>
      )}

      {mode === 'mixed' && !siteConfig.availability.pioenenAvailable && (
        <div className="mt-5 rounded-md border border-[#E6E0D8] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#57504B]">
          <span className="font-semibold text-[#8A4A3D]">Pioenrozen:</span>{' '}
          <span className="whitespace-pre-line">
            {siteConfig.availability.pioenenNote}
          </span>
        </div>
      )}

      {(mode === 'mixed' ||
        mode === 'eidbloemen' ||
        mode === 'moederdag' ||
        mode === 'valentijnsdag') &&
        !siteConfig.availability.mandenAvailable && (
          <div className="mt-3 rounded-md border border-[#E6E0D8] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#57504B]">
            <span className="font-semibold text-[#8A4A3D]">
              Mandjes / Bloemenmanden:
            </span>{' '}
            <span className="whitespace-pre-line">
              {siteConfig.availability.mandenNote}
            </span>
          </div>
        )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Stap 1: Richtbudget */}
          <div>
            <span className="block text-xs font-medium uppercase tracking-wider text-[#57504B]">
              1. Kies je richtbudget (vanaf {formatEuro(minBudget)})
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {budgetPresets.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setSelectedBudget(amount)}
                  className={`rounded-md border px-2.5 py-2.5 text-sm font-medium tabular-nums transition-colors ${
                    selectedBudget === amount
                      ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                      : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#1D1917] hover:bg-[#EFEAE2]'
                  }`}
                >
                  {formatEuro(amount)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedBudget('custom')}
                className={`rounded-md border px-2.5 py-2.5 text-xs font-medium transition-colors ${
                  selectedBudget === 'custom'
                    ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                    : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#1D1917] hover:bg-[#EFEAE2]'
                }`}
              >
                Anders
              </button>
            </div>
            {selectedBudget === 'custom' && (
              <div className="mt-2.5 flex items-center gap-2">
                <span className="text-sm font-medium text-[#57504B]">€</span>
                <input
                  type="number"
                  min={minBudget}
                  step={5}
                  value={customBudgetInput}
                  onChange={(e) => setCustomBudgetInput(e.target.value)}
                  className="h-11 w-32 min-w-0 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 text-sm tabular-nums text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Stap 2: Kleuren, soorten bloemen & jouw wensen */}
          <div className="min-w-0">
            <label
              htmlFor={`free-notes-${mode}`}
              className="block text-xs font-medium uppercase tracking-wider text-[#57504B]"
            >
              {copy.notesLabel}
            </label>
            <textarea
              id={`free-notes-${mode}`}
              rows={5}
              value={freeNotes}
              onChange={(e) => setFreeNotes(e.target.value)}
              placeholder={copy.notesPlaceholder}
              className="mt-1.5 w-full min-w-0 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] p-3.5 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
            />
            {unavailableFlowerError && (
              <p className="mt-2 rounded-md border border-[#9B3B2B]/30 bg-[#9B3B2B]/10 px-3 py-2 text-xs font-medium text-[#8A3022]">
                {unavailableFlowerError} — kies andere bloemen om je aanvraag te versturen.
              </p>
            )}
            <div className="mt-2 space-y-0.5 text-xs text-[#786E67]">
              <p>Scroll naar beneden voor voorbeelden uit deze collectie ter inspiratie.</p>
              <p>Heb je eigen inspo-foto’s? Die kun je straks direct meesturen in het WhatsApp-bericht.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-5 rounded-lg border border-[#E6E0D8] bg-[#FAF8F5] p-5 lg:col-span-5">
          <div className="space-y-4">
            <div className="min-w-0">
              <label
                htmlFor={`pickup-date-${mode}`}
                className="block text-xs font-medium uppercase tracking-wider text-[#57504B]"
              >
                Gewenste afhaaldatum (Lisserbroek) <span className="text-[#9B3B2B]">*</span>
              </label>
              <div className="mt-1.5">
                <PickupDatePicker
                  id={`pickup-date-${mode}`}
                  value={pickupDate}
                  onChange={(val) => {
                    setPickupDate(val);
                    if (val) setDateError(false);
                  }}
                  blockedDates={siteConfig.availability.blockedDates}
                  bgClass="bg-white"
                  hasError={dateError}
                />
              </div>
              {dateError && (
                <p className="mt-1.5 text-xs font-medium text-[#9B3B2B]">
                  Kies eerst een gewenste afhaaldatum.
                </p>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              <span className="block text-xs font-medium uppercase tracking-wider text-[#57504B]">
                Persoonlijke extra’s (optioneel)
              </span>

              <div className="rounded-md border border-[#E6E0D8] bg-white px-3.5 py-2.5">
                <label className="flex cursor-pointer items-center justify-between text-sm text-[#1D1917]">
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={addLint}
                      onChange={(e) => setAddLint(e.target.checked)}
                      className="h-4 w-4 accent-[#5C1B28]"
                    />
                    Gepersonaliseerd lint
                  </span>
                  <span className="text-xs font-medium text-[#57504B] tabular-nums">
                    +{formatEuro(priceConfig.extrasWithBouquet.lint)}
                  </span>
                </label>
                {addLint && (
                  <div className="mt-2.5 space-y-2">
                    <input
                      type="text"
                      value={lintText}
                      onChange={(e) => setLintText(e.target.value)}
                      placeholder="Tekst voor op het lint"
                      className="h-10 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 text-sm text-[#1D1917] placeholder:text-[#9A9088] focus:border-[#5C1B28] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setLintFontStyle('sierletters')}
                        className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                          lintFontStyle === 'sierletters'
                            ? 'border-[#5C1B28] bg-[#5C1B28] text-white'
                            : 'border-[#D4CBC0] bg-[#FAF8F5] text-[#1D1917] hover:bg-[#EFEAE2]'
                        }`}
                      >
                        <span className="font-display italic text-sm">
                          Sierletters
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLintFontStyle('normaal')}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          lintFontStyle === 'normaal'
                            ? 'border-[#5C1B28] bg-[#5C1B28] text-white'
                            : 'border-[#D4CBC0] bg-[#FAF8F5] text-[#1D1917] hover:bg-[#EFEAE2]'
                        }`}
                      >
                        Normaal lettertype
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-md border border-[#E6E0D8] bg-white px-3.5 py-2.5">
                <label className="flex cursor-pointer items-center justify-between text-sm text-[#1D1917]">
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={addSluier}
                      onChange={(e) => setAddSluier(e.target.checked)}
                      className="h-4 w-4 accent-[#5C1B28]"
                    />
                    Sluier (veil)
                  </span>
                  <span className="text-xs font-medium text-[#57504B] tabular-nums">
                    +{formatEuro(priceConfig.extrasWithBouquet.sluier)}
                  </span>
                </label>
                {addSluier && (
                  <input
                    type="text"
                    value={sluierText}
                    onChange={(e) => setSluierText(e.target.value)}
                    placeholder="Tekst voor op de sluier"
                    className="mt-2.5 h-10 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 text-sm text-[#1D1917] placeholder:text-[#9A9088] focus:border-[#5C1B28] focus:outline-none"
                  />
                )}
              </div>

              <div className="rounded-md border border-[#E6E0D8] bg-white px-3.5 py-2.5">
                <label className="flex cursor-pointer items-center justify-between text-sm text-[#1D1917]">
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={addGipsNaam}
                      onChange={(e) => setAddGipsNaam(e.target.checked)}
                      className="h-4 w-4 accent-[#5C1B28]"
                    />
                    Letter of naam in gipskruid
                  </span>
                  <span className="text-xs font-medium text-[#57504B] tabular-nums">
                    +{formatEuro(priceConfig.extrasWithBouquet.gipsnaam)}
                  </span>
                </label>
                {addGipsNaam && (
                  <input
                    type="text"
                    value={gipsNaamText}
                    onChange={(e) => setGipsNaamText(e.target.value)}
                    placeholder="Naam of initialen (bijv. Sara of H ♥ C)"
                    className="mt-2.5 h-10 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 text-sm text-[#1D1917] placeholder:text-[#9A9088] focus:border-[#5C1B28] focus:outline-none"
                  />
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-[#E6E0D8] pt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[#57504B]">
                Richtprijs totaal
              </span>
              <span className="font-display text-3xl font-semibold tabular-nums text-[#5C1B28]">
                {formatEuro(totalEstimate)}
              </span>
            </div>
            {orderBlocked ? (
              <span className="mt-4 inline-flex w-full items-center justify-center rounded-md bg-[#E6E0D8] px-5 py-3.5 text-sm font-medium text-[#786E67]">
                Momenteel niet beschikbaar
              </span>
            ) : (
              <a
                href={orderHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!pickupDate.trim()) {
                    e.preventDefault();
                    setDateError(true);
                    const el = document.getElementById(`pickup-date-${mode}`);
                    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    el?.focus();
                    return;
                  }
                  setDateError(false);
                  onSubmitOrder(copy.orderTitle, orderMessage);
                }}
                className="mt-4 inline-flex w-full items-center justify-center rounded-md bg-[#5C1B28] px-5 py-3.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#46131D]"
              >
                {usingWhatsApp
                  ? 'Verstuur aanvraag via WhatsApp'
                  : 'Verstuur aanvraag via Instagram DM'}
              </a>
            )}
            {!orderBlocked && dateError && (
              <p className="mt-2 text-center text-xs font-medium text-[#9B3B2B]">
                Vul eerst een gewenste afhaaldatum in om je aanvraag te versturen.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
