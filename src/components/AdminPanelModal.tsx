import {
  CalendarOff,
  Check,
  Lock,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import type { SaveConfigResult } from '../App';
import {
  BlockedDateRange,
  buildOrderChatUrl,
  compressImageFile,
  formatDutchDateLabel,
  isLookbookPhotoUnavailable,
  LookbookCategory,
  LookbookPhoto,
  normalizeWhatsAppNumber,
  OccasionId,
  PageId,
  RoseColorId,
  RoseQuantity,
  SeasonMode,
  SiteConfig,
} from '../data/catalog';
import { PickupDatePicker } from './PickupDatePicker';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  siteConfig: SiteConfig;
  onSaveConfig: (next: SiteConfig, passcode: string) => Promise<SaveConfigResult>;
}

type AdminTab = 'start' | 'fotos' | 'reviews' | 'prijzen';
type PhotoSubTab =
  | 'portfolio'
  | 'rozen'
  | 'producten'
  | 'gelegenheden'
  | 'bruiloften'
  | 'over';

const ROSE_QUANTITIES: RoseQuantity[] = [20, 30, 40, 50, 60, 80, 100];

const CATEGORY_PAGE_OPTIONS: {
  value: Exclude<PageId, 'home' | 'over-mira' | 'voorwaarden'>;
  label: string;
}[] = [
  { value: 'rozenboeketten', label: 'Rozenboeketten' },
  { value: 'mixed', label: 'Mixed Bouquets' },
  { value: 'extras', label: 'Losse Extra’s' },
  { value: 'trosrozen', label: 'Trosrozen' },
  { value: 'bruiloften', label: 'Bruiloften' },
  { value: 'bloembasket', label: 'Bloembasket' },
  { value: 'eidbloemen', label: 'Eid Bloemen' },
  { value: 'moederdag', label: 'Moederdag Bloemen' },
  { value: 'valentijnsdag', label: 'Valentijnsdagbloemen' },
];

const PICKER_CATEGORIES: { id: LookbookCategory; label: string }[] = [
  { id: 'alles', label: 'Alle foto’s' },
  { id: 'rozenboeketten', label: 'Rozenboeketten' },
  { id: 'mixed', label: 'Mixed & Manden' },
  { id: 'extras', label: 'Extra’s' },
  { id: 'trosrozen', label: 'Trosrozen' },
  { id: 'bruiloften', label: 'Bruiloften' },
  { id: 'bloembasket', label: 'Bloembasket' },
  { id: 'eidbloemen', label: 'Eid Bloemen' },
  { id: 'moederdag', label: 'Moederdag Bloemen' },
  { id: 'valentijnsdag', label: 'Valentijnsdagbloemen' },
];

const LOOKBOOK_CATEGORY_LABELS: Record<
  Exclude<LookbookCategory, 'alles'>,
  string
> = {
  rozenboeketten: 'Rozenboeketten',
  trosrozen: 'Trosrozen',
  mixed: 'Mixed Bouquets',
  extras: 'Losse Extra’s',
  bruiloften: 'Bruiloften',
  bloembasket: 'Bloembasket',
  eidbloemen: 'Eid Bloemen',
  moederdag: 'Moederdag Bloemen',
  valentijnsdag: 'Valentijnsdagbloemen',
};

const PANEL_PASSWORD = 'Amara123!';

interface PriceInputProps {
  value: number;
  onChange: (nextValue: number) => void;
  ariaLabel?: string;
  className?: string;
}

function PriceInput({
  value,
  onChange,
  ariaLabel,
  className,
}: PriceInputProps) {
  const [text, setText] = useState(() => String(value));
  const focusedRef = useRef(false);

  useEffect(() => {
    if (!focusedRef.current) {
      setText(String(value));
    }
  }, [value]);

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      aria-label={ariaLabel}
      value={text}
      onFocus={() => {
        focusedRef.current = true;
      }}
      onChange={(e) => {
        const digitsOnly = e.target.value.replace(/\D/g, '');
        setText(digitsOnly);
        if (digitsOnly === '') {
          onChange(0);
        } else {
          onChange(Math.max(0, Number.parseInt(digitsOnly, 10) || 0));
        }
      }}
      onBlur={() => {
        focusedRef.current = false;
        const parsed =
          text === '' ? 0 : Math.max(0, Number.parseInt(text, 10) || 0);
        setText(String(parsed));
        onChange(parsed);
      }}
      className={className}
    />
  );
}

export function AdminPanelModal({
  isOpen,
  onClose,
  siteConfig,
  onSaveConfig,
}: AdminPanelModalProps) {
  const [draft, setDraft] = useState<SiteConfig>(siteConfig);
  const draftRef = useRef<SiteConfig>(siteConfig);
  const sessionPasscodeRef = useRef('');
  const hasLocalEditsRef = useRef(false);
  const phoneSaveTimerRef = useRef<number | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('start');
  const [photoSubTab, setPhotoSubTab] = useState<PhotoSubTab>('portfolio');
  const [selectedRoseColor, setSelectedRoseColor] =
    useState<RoseColorId>('rood');
  const [selectedSeasonTab, setSelectedSeasonTab] =
    useState<OccasionId>('bloembasket');
  const [portfolioFilter, setPortfolioFilter] =
    useState<LookbookCategory>('alles');
  const [uploadPortfolioCategory, setUploadPortfolioCategory] = useState<
    Exclude<LookbookCategory, 'alles'>
  >('mixed');
  const [editPriceSeasonTab, setEditPriceSeasonTab] = useState<SeasonMode>(
    siteConfig.prices.activeSeason
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [blockStartDate, setBlockStartDate] = useState('');
  const [blockEndDate, setBlockEndDate] = useState('');
  const [blockReason, setBlockReason] = useState('');

  useEffect(() => {
    if (isOpen) {
      hasLocalEditsRef.current = false;
      draftRef.current = siteConfig;
      setDraft(siteConfig);
      setEditPriceSeasonTab(siteConfig.prices.activeSeason);
      setUploadError(null);
      setSaveError(null);
      setSavedNotice(false);
      setPasswordInput('');
      setPasswordError(false);
      setBlockStartDate('');
      setBlockEndDate('');
      setBlockReason('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!unlocked || !hasLocalEditsRef.current) {
      draftRef.current = siteConfig;
      setDraft(siteConfig);
      setEditPriceSeasonTab(siteConfig.prices.activeSeason);
    }
  }, [siteConfig, unlocked]);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    return () => {
      if (phoneSaveTimerRef.current) {
        window.clearTimeout(phoneSaveTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (passwordInput === PANEL_PASSWORD) {
      sessionPasscodeRef.current = passwordInput;
      setUnlocked(true);
      setPasswordInput('');
      setPasswordError(false);
    } else {
      setPasswordError(true);
    }
  };

  if (!unlocked) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D1917]/60 p-4 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="beheringspaneel-login-title"
      >
        <div className="relative w-full max-w-sm rounded-lg border border-[#E6E0D8] bg-[#FAF8F5] p-6 shadow-2xl">
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluiten"
            className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-md text-[#57504B] hover:bg-[#EFEAE2]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 text-[#5C1B28]">
            <Lock className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider text-[#786E67]">
              MIRA Blooms
            </span>
          </div>
          <h3
            id="beheringspaneel-login-title"
            className="mt-1 font-display text-2xl font-medium text-[#1D1917]"
          >
            Beheringspaneel
          </h3>
          <p className="mt-1 text-xs text-[#57504B]">
            Voer het wachtwoord in om verder te gaan.
          </p>

          <form onSubmit={handleUnlock} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="panel-password-input"
                className="block text-xs font-medium text-[#57504B]"
              >
                Wachtwoord
              </label>
              <input
                id="panel-password-input"
                type="password"
                autoFocus
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (passwordError) setPasswordError(false);
                }}
                placeholder="Wachtwoord"
                className="mt-1.5 h-10 w-full rounded-md border border-[#D4CBC0] bg-white px-3 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
              />
              {passwordError && (
                <p className="mt-1.5 text-xs text-[#9B3B2B]">
                  Onjuist wachtwoord. Probeer het opnieuw.
                </p>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center rounded-md bg-[#5C1B28] px-4 py-2.5 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#46131D]"
            >
              Ontgrendelen
            </button>
          </form>
        </div>
      </div>
    );
  }

  const updateDraft = (updater: (prev: SiteConfig) => SiteConfig) => {
    hasLocalEditsRef.current = true;
    const next = updater(draftRef.current);
    draftRef.current = next;
    setDraft(next);
    return next;
  };

  const updateCard = (
    cardId: string,
    patch: Partial<SiteConfig['homepageCards'][number]>
  ) => {
    updateDraft((prev) => ({
      ...prev,
      homepageCards: prev.homepageCards.map((card) =>
        card.id === cardId ? { ...card, ...patch } : card
      ),
    }));
  };

  const updateAboutText = (
    field: keyof SiteConfig['texts']['about'],
    value: string
  ) => {
    updateDraft((prev) => ({
      ...prev,
      texts: {
        ...prev.texts,
        about: {
          ...prev.texts.about,
          [field]: value,
        },
      },
    }));
  };

  const updateRosePrice = (
    season: SeasonMode,
    qty: RoseQuantity,
    num: number
  ) => {
    const clean = Math.max(0, num || 0);
    updateDraft((prev) => ({
      ...prev,
      prices: {
        ...prev.prices,
        roses: {
          ...prev.prices.roses,
          [season]: {
            ...prev.prices.roses[season],
            [qty]: clean,
          },
        },
      },
    }));
  };

  const processUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string, cleanName: string) => void
  ) => {
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFile(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      onDone(dataUrl, cleanName || 'Nieuwe foto');
    } catch {
      setUploadError('Kon deze afbeelding niet verwerken. Probeer een andere foto.');
    }
  };

  const handleDirectUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    onDone: (dataUrl: string, cleanName: string) => void
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    await processUpload(file, onDone);
  };

  const handleAddPortfolioUploads = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    setUploadError(null);

    const cat =
      portfolioFilter !== 'alles' ? portfolioFilter : uploadPortfolioCategory;
    const catLabel = LOOKBOOK_CATEGORY_LABELS[cat];

    const newPhotos: LookbookPhoto[] = [];
    for (const file of files) {
      try {
        const dataUrl = await compressImageFile(file);
        const cleanName = file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[_-]+/g, ' ');
        newPhotos.push({
          id: `lb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          src: dataUrl,
          title: cleanName || catLabel,
          category: cat,
          categoryLabel: catLabel,
          detail: `${catLabel} · Handgemaakt door MIRA Blooms`,
        });
      } catch {
        setUploadError('Sommige foto’s konden niet worden verwerkt.');
      }
    }

    if (newPhotos.length > 0) {
      commitNow((prev) => ({
        ...prev,
        lookbookPhotos: [...newPhotos, ...prev.lookbookPhotos],
      }));
    }
  };

  const persistAndReport = async (next: SiteConfig) => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const res = await onSaveConfig(next, sessionPasscodeRef.current);
      if (!res.ok || !res.cloudSynced) {
        setSaveError(
          res.message ||
            'Kon niet live opslaan. Controleer je internetverbinding en probeer opnieuw.'
        );
        return false;
      }
      hasLocalEditsRef.current = false;
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  const commitNow = async (updater: (prev: SiteConfig) => SiteConfig) => {
    const next = updateDraft(updater);
    await persistAndReport(next);
  };

  const handleSave = async () => {
    if (phoneSaveTimerRef.current) {
      window.clearTimeout(phoneSaveTimerRef.current);
      phoneSaveTimerRef.current = null;
    }
    await persistAndReport(draftRef.current);
  };

  const handleAddBlockedDate = async () => {
    if (!blockStartDate) return;
    const end =
      blockEndDate && blockEndDate >= blockStartDate
        ? blockEndDate
        : blockStartDate;
    const newEntry: BlockedDateRange = {
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      startDate: blockStartDate,
      endDate: end,
      reason: blockReason.trim(),
    };
    setBlockStartDate('');
    setBlockEndDate('');
    setBlockReason('');
    await commitNow((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        blockedDates: [...(prev.availability.blockedDates ?? []), newEntry]
          .sort((a, b) => a.startDate.localeCompare(b.startDate))
          .slice(0, 60),
      },
    }));
  };

  const activeRoseColorObj =
    draft.roseColors.find((c) => c.id === selectedRoseColor) ??
    draft.roseColors[0];

  const extrasExamplePhotos = draft.lookbookPhotos.filter(
    (p) => p.category === 'extras'
  );

  const seasonExamplePhotos = draft.lookbookPhotos.filter(
    (p) => p.category === selectedSeasonTab
  );

  const filteredPortfolioPhotos =
    portfolioFilter === 'alles'
      ? draft.lookbookPhotos
      : draft.lookbookPhotos.filter((p) => p.category === portfolioFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D1917]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-lg border border-[#E6E0D8] bg-[#FAF8F5] p-5 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Sluiten"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md text-[#57504B] hover:bg-[#EFEAE2]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#786E67]">
              MIRA Blooms
            </p>
            <h3
              id="admin-panel-title"
              className="mt-0.5 font-display text-2xl font-medium text-[#1D1917] sm:text-3xl"
            >
              Beheringspaneel
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              sessionPasscodeRef.current = '';
              setUnlocked(false);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E0D8] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#786E67] hover:text-[#1D1917]"
          >
            <Lock className="h-3 w-3" />
            <span>Vergrendel</span>
          </button>
        </div>

        {/* 4 Simple Main Tabs */}
        <div
          role="tablist"
          className="mt-4 flex flex-wrap gap-1.5 rounded-lg border border-[#E6E0D8] bg-white p-1.5"
        >
          {(
            [
              { id: 'start', label: '1. Start & Aan/Uit' },
              { id: 'fotos', label: '2. Foto’s & Producten' },
              { id: 'reviews', label: '3. Reviews & Teksten' },
              { id: 'prijzen', label: '4. Prijzen' },
            ] as { id: AdminTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#5C1B28] text-[#FAF8F5]'
                  : 'text-[#57504B] hover:bg-[#FAF8F5] hover:text-[#1D1917]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {uploadError && (
          <p className="mt-3 rounded-md border border-[#9B3B2B]/30 bg-[#9B3B2B]/10 px-3 py-2 text-xs text-[#9B3B2B]">
            {uploadError}
          </p>
        )}

        {saveError && (
          <p className="mt-3 rounded-md border border-[#9B3B2B]/30 bg-[#9B3B2B]/10 px-3 py-2 text-xs text-[#9B3B2B]">
            {saveError}
          </p>
        )}

        <>
            {/* TAB 1: START & AAN/UIT */}
            {activeTab === 'start' && (
              <div className="mt-6 space-y-5">
                {/* 1. WhatsApp-nummer & Bestelknoppen (Bovenaan, direct invulbaar) */}
                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                    WhatsApp-nummer voor alle bestellingen
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                    <div className="min-w-0 sm:col-span-8">
                      <label
                        htmlFor="wa-number-input"
                        className="block text-xs text-[#57504B]"
                      >
                        Jouw WhatsApp-nummer (bijv. 0612345678 of +31 6 12345678)
                      </label>
                      <input
                        id="wa-number-input"
                        type="tel"
                        value={draft.whatsappNumber}
                        onChange={(e) => {
                          const val = e.target.value;
                          const next = updateDraft((prev) => ({
                            ...prev,
                            orderChannel: 'whatsapp',
                            whatsappNumber: val,
                          }));
                          if (phoneSaveTimerRef.current) {
                            window.clearTimeout(phoneSaveTimerRef.current);
                          }
                          phoneSaveTimerRef.current = window.setTimeout(() => {
                            void persistAndReport(next);
                          }, 1000);
                        }}
                        onBlur={() => {
                          if (phoneSaveTimerRef.current) {
                            window.clearTimeout(phoneSaveTimerRef.current);
                            phoneSaveTimerRef.current = null;
                          }
                          if (hasLocalEditsRef.current) {
                            void persistAndReport(draftRef.current);
                          }
                        }}
                        placeholder="Bijv. 06 12345678"
                        className="mt-1.5 h-11 w-full min-w-0 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3.5 text-sm text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                      />
                    </div>
                    <div className="flex gap-2 sm:col-span-4">
                      <button
                        type="button"
                        onClick={() =>
                          commitNow((prev) => ({
                            ...prev,
                            orderChannel: 'whatsapp',
                          }))
                        }
                        className={`flex-1 rounded-md border px-3 py-2.5 text-xs font-medium transition-colors ${
                          draft.orderChannel === 'whatsapp'
                            ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                            : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#1D1917]'
                        }`}
                      >
                        WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          commitNow((prev) => ({
                            ...prev,
                            orderChannel: 'instagram',
                          }))
                        }
                        className={`flex-1 rounded-md border px-3 py-2.5 text-xs font-medium transition-colors ${
                          draft.orderChannel === 'instagram'
                            ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                            : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#1D1917]'
                        }`}
                      >
                        Instagram
                      </button>
                    </div>
                  </div>
                  {draft.orderChannel === 'whatsapp' && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      {normalizeWhatsAppNumber(draft.whatsappNumber).length >= 9 ? (
                        <>
                          <span className="font-medium text-[#2F5D3A]">
                            ✓ Direct actief op +{normalizeWhatsAppNumber(draft.whatsappNumber)}
                          </span>
                          <a
                            href={buildOrderChatUrl(
                              draft,
                              'Testbericht vanuit MIRA Blooms Beheringspaneel!'
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-[#5C1B28] underline underline-offset-4 hover:text-[#46131D]"
                          >
                            Test WhatsApp-chat
                          </a>
                        </>
                      ) : (
                        <span className="text-[#9B3B2B]">
                          Vul hierboven een geldig 06-nummer in zodat klanten direct in jouw chat uitkomen.
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* 2. Seizoens- & Beschikbaarheidsschakelaars */}
                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                    Beschikbaarheid bloemen (Aan / Uit)
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Trosrozen */}
                    <div className="rounded-md border border-[#E6E0D8] bg-[#FAF8F5] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#1D1917]">
                          Trosrozen
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            commitNow((prev) => ({
                              ...prev,
                              availability: {
                                ...prev.availability,
                                trosrozenAvailable:
                                  !prev.availability.trosrozenAvailable,
                              },
                            }))
                          }
                          className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                            draft.availability.trosrozenAvailable
                              ? 'bg-[#2F5D3A] text-white'
                              : 'bg-[#8A3022] text-white'
                          }`}
                        >
                          {draft.availability.trosrozenAvailable
                            ? 'Beschikbaar'
                            : 'Niet beschikbaar'}
                        </button>
                      </div>
                      {!draft.availability.trosrozenAvailable && (
                        <textarea
                          rows={2}
                          value={draft.availability.trosrozenNote}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              availability: {
                                ...prev.availability,
                                trosrozenNote: e.target.value,
                              },
                            }))
                          }
                          placeholder="Melding op de website"
                          className="mt-3 w-full rounded border border-[#D4CBC0] bg-white px-2.5 py-1.5 text-xs text-[#1D1917]"
                        />
                      )}
                    </div>

                    {/* Pioenrozen */}
                    <div className="rounded-md border border-[#E6E0D8] bg-[#FAF8F5] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#1D1917]">
                          Pioenrozen (Voorjaar / Zomer)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            commitNow((prev) => ({
                              ...prev,
                              availability: {
                                ...prev.availability,
                                pioenenAvailable:
                                  !prev.availability.pioenenAvailable,
                              },
                            }))
                          }
                          className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                            draft.availability.pioenenAvailable
                              ? 'bg-[#2F5D3A] text-white'
                              : 'bg-[#8A3022] text-white'
                          }`}
                        >
                          {draft.availability.pioenenAvailable
                            ? 'Beschikbaar'
                            : 'Niet beschikbaar'}
                        </button>
                      </div>
                      {!draft.availability.pioenenAvailable && (
                        <textarea
                          rows={2}
                          value={draft.availability.pioenenNote}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              availability: {
                                ...prev.availability,
                                pioenenNote: e.target.value,
                              },
                            }))
                          }
                          placeholder="Melding bij pioenrozen"
                          className="mt-3 w-full rounded border border-[#D4CBC0] bg-white px-2.5 py-1.5 text-xs text-[#1D1917]"
                        />
                      )}
                    </div>

                    {/* Mandjes / Bloemenmanden */}
                    <div className="rounded-md border border-[#E6E0D8] bg-[#FAF8F5] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#1D1917]">
                          Mandjes / Bloemenmanden
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            commitNow((prev) => ({
                              ...prev,
                              availability: {
                                ...prev.availability,
                                mandenAvailable:
                                  !prev.availability.mandenAvailable,
                              },
                            }))
                          }
                          className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                            draft.availability.mandenAvailable
                              ? 'bg-[#2F5D3A] text-white'
                              : 'bg-[#8A3022] text-white'
                          }`}
                        >
                          {draft.availability.mandenAvailable
                            ? 'Beschikbaar'
                            : 'Niet beschikbaar'}
                        </button>
                      </div>
                      {!draft.availability.mandenAvailable && (
                        <textarea
                          rows={2}
                          value={draft.availability.mandenNote}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              availability: {
                                ...prev.availability,
                                mandenNote: e.target.value,
                              },
                            }))
                          }
                          placeholder="Melding bij mandjes (bijv. Momenteel niet op voorraad)"
                          className="mt-3 w-full rounded border border-[#D4CBC0] bg-white px-2.5 py-1.5 text-xs text-[#1D1917]"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* 2b. Geblokkeerde afhaaldata & vakanties */}
                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                  <div className="flex items-center gap-2">
                    <CalendarOff className="h-4 w-4 text-[#5C1B28]" />
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                      Geblokkeerde afhaaldata &amp; vakanties
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-[#786E67]">
                    Blokkeer losse datums of een periode (bijv. 29 t/m 31 december). Klanten kunnen deze dagen niet kiezen als afhaaldatum.
                  </p>

                  <div className="mt-4 space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label
                          htmlFor="block-start-date"
                          className="mb-1.5 block text-[11px] font-medium text-[#57504B]"
                        >
                          Van datum *
                        </label>
                        <PickupDatePicker
                          id="block-start-date"
                          value={blockStartDate}
                          onChange={(nextStart) => {
                            setBlockStartDate(nextStart);
                            if (blockEndDate && nextStart && blockEndDate < nextStart) {
                              setBlockEndDate(nextStart);
                            }
                          }}
                          blockedDates={draft.availability.blockedDates ?? []}
                          placeholder="Kies startdatum"
                          allowBlockedDates
                        />
                      </div>
                      <div className="min-w-0">
                        <label
                          htmlFor="block-end-date"
                          className="mb-1.5 block text-[11px] font-medium text-[#57504B]"
                        >
                          T/m datum (optioneel)
                        </label>
                        <PickupDatePicker
                          id="block-end-date"
                          value={blockEndDate}
                          onChange={setBlockEndDate}
                          blockedDates={draft.availability.blockedDates ?? []}
                          placeholder="Kies einddatum"
                          allowBlockedDates
                          minDate={blockStartDate || undefined}
                          align="right"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                      <div className="min-w-0 sm:col-span-8">
                        <label
                          htmlFor="block-reason"
                          className="mb-1.5 block text-[11px] font-medium text-[#57504B]"
                        >
                          Reden (optioneel)
                        </label>
                        <textarea
                          id="block-reason"
                          rows={1}
                          value={blockReason}
                          onChange={(e) => setBlockReason(e.target.value)}
                          placeholder="Bijv. Oud & Nieuw"
                          className="block min-h-11 w-full min-w-0 resize-y rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm leading-5 text-[#1D1917] focus:border-[#5C1B28] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <button
                          type="button"
                          disabled={
                            !blockStartDate ||
                            (draft.availability.blockedDates ?? []).length >= 60
                          }
                          onClick={() => void handleAddBlockedDate()}
                          className="inline-flex h-11 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#5C1B28] px-4 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#46131D] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Plus className="h-3.5 w-3.5 shrink-0" />
                          <span>Datum blokkeren</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {(draft.availability.blockedDates ?? []).length > 0 ? (
                    <div className="mt-4 space-y-2">
                      {(draft.availability.blockedDates ?? []).map((entry) => {
                        const isSingle =
                          !entry.endDate || entry.endDate === entry.startDate;
                        const label = isSingle
                          ? formatDutchDateLabel(entry.startDate)
                          : `${formatDutchDateLabel(entry.startDate)} t/m ${formatDutchDateLabel(entry.endDate)}`;
                        return (
                          <div
                            key={entry.id}
                            className="flex items-center justify-between gap-3 rounded-md border border-[#E6E0D8] bg-[#FAF8F5] px-3.5 py-2.5"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#1D1917]">
                                {label}
                              </p>
                              {entry.reason && (
                                <p className="mt-0.5 whitespace-pre-line text-[11px] text-[#786E67]">
                                  {entry.reason}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                void commitNow((prev) => ({
                                  ...prev,
                                  availability: {
                                    ...prev.availability,
                                    blockedDates: (
                                      prev.availability.blockedDates ?? []
                                    ).filter((b) => b.id !== entry.id),
                                  },
                                }))
                              }
                              aria-label="Geblokkeerde datum verwijderen"
                              className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#9B3B2B] hover:bg-[#9B3B2B]/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Verwijder</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-3 text-[11px] text-[#786E67]">
                      Er zijn momenteel geen specifieke datums of periodes geblokkeerd.
                    </p>
                  )}
                </div>

                {/* 3. Seizoenscollecties */}
                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                    Seizoenscollecties
                  </p>
                  <p className="mt-1 text-xs text-[#786E67]">
                    Zet aan of uit welke collecties als categorie op de voorpagina zichtbaar zijn.
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {draft.occasions.map((occ) => (
                      <div
                        key={occ.id}
                        className={`flex items-center gap-3 rounded-md border p-3 ${
                          occ.visible
                            ? 'border-[#2F5D3A]/40 bg-[#2F5D3A]/5'
                            : 'border-[#E6E0D8] bg-[#FAF8F5]'
                        }`}
                      >
                        <img
                          src={occ.imageSrc}
                          alt={occ.title}
                          referrerPolicy="no-referrer"
                          className="h-16 w-14 shrink-0 rounded object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="break-words text-xs font-semibold leading-snug text-[#1D1917]">
                              {occ.title}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                commitNow((prev) => ({
                                  ...prev,
                                  occasions: prev.occasions.map((item) =>
                                    item.id === occ.id
                                      ? { ...item, visible: !item.visible }
                                      : item
                                  ),
                                }))
                              }
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                occ.visible
                                  ? 'bg-[#2F5D3A] text-white'
                                  : 'bg-[#D4CBC0] text-[#57504B]'
                              }`}
                            >
                              {occ.visible ? 'AAN' : 'UIT'}
                            </button>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#5C1B28] bg-white px-2.5 py-1 text-[11px] font-medium text-[#5C1B28] hover:bg-[#5C1B28] hover:text-white">
                              <Upload className="h-3 w-3" />
                              <span>Upload foto</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleDirectUpload(e, (dataUrl) =>
                                    commitNow((prev) => ({
                                      ...prev,
                                      occasions: prev.occasions.map((o) =>
                                        o.id === occ.id
                                          ? { ...o, imageSrc: dataUrl }
                                          : o
                                      ),
                                    }))
                                  )
                                }
                                className="sr-only"
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Slogan & Hoofdknop */}
                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                    Slogan &amp; Knop voorpagina
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      <label className="block text-xs text-[#57504B]">
                        Slogan onder MIRA Blooms
                      </label>
                      <textarea
                        rows={2}
                        value={draft.heroSubtitle}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            heroSubtitle: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1D1917]"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="block text-xs text-[#57504B]">
                        Tekst op de hoofdknop
                      </label>
                      <textarea
                        rows={2}
                        value={draft.heroCtaLabel}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            heroCtaLabel: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1D1917]"
                      />
                    </div>
                  </div>
                </div>

                {/* 5. De 5 voorpagina-foto's */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#57504B]">
                    De 5 foto’s op de voorpagina
                  </p>
                  {draft.homepageCards.map((card, idx) => (
                    <div
                      key={card.id}
                      className="flex flex-col gap-4 rounded-lg border border-[#E6E0D8] bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3 shrink-0">
                        <img
                          src={card.imageSrc}
                          alt={card.label}
                          referrerPolicy="no-referrer"
                          className="h-20 w-16 rounded-md object-cover"
                        />
                        <div className="flex flex-col gap-1.5">
                          <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#5C1B28] bg-white px-3 py-1.5 text-xs font-medium text-[#5C1B28] hover:bg-[#5C1B28] hover:text-white">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload foto</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                handleDirectUpload(e, (dataUrl) =>
                                  void commitNow((prev) => ({
                                    ...prev,
                                    homepageCards: prev.homepageCards.map((c) =>
                                      c.id === card.id
                                        ? { ...c, imageSrc: dataUrl }
                                        : c
                                    ),
                                  }))
                                )
                              }
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-[11px] text-[#786E67]">
                            Titel {idx + 1}
                          </label>
                          <textarea
                            rows={2}
                            value={card.label}
                            onChange={(e) =>
                              updateCard(card.id, { label: e.target.value })
                            }
                            className="mt-1 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1.5 text-sm text-[#1D1917]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#786E67]">
                            Subtekst
                          </label>
                          <textarea
                            rows={2}
                            value={card.sublabel}
                            onChange={(e) =>
                              updateCard(card.id, { sublabel: e.target.value })
                            }
                            className="mt-1 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1.5 text-sm text-[#1D1917]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#786E67]">
                            Opent pagina
                          </label>
                          <select
                            value={card.targetPage}
                            onChange={(e) =>
                              updateCard(card.id, {
                                targetPage: e.target.value as Exclude<
                                  PageId,
                                  'home' | 'over-mira' | 'voorwaarden'
                                >,
                              })
                            }
                            className="mt-1 h-9 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 text-sm text-[#1D1917]"
                          >
                            {CATEGORY_PAGE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: FOTO'S & PRODUCTEN */}
            {activeTab === 'fotos' && (
              <div className="mt-6 space-y-5">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'portfolio', label: 'Voorbeelden per collectie' },
                      { id: 'rozen', label: 'Rozenboeketten' },
                      { id: 'gelegenheden', label: 'Seizoenscollecties' },
                      { id: 'producten', label: 'Losse Extra’s' },
                      { id: 'bruiloften', label: 'Bruiloften' },
                      { id: 'over', label: 'Over ons & Logo' },
                    ] as { id: PhotoSubTab; label: string }[]
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setPhotoSubTab(sub.id)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        photoSubTab === sub.id
                          ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                          : 'border-[#E6E0D8] bg-white text-[#57504B] hover:text-[#1D1917]'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {/* VOORBEELDEN PER COLLECTIE */}
                {photoSubTab === 'portfolio' && (
                  <div className="space-y-4">
                    <div className="rounded-lg border border-[#E6E0D8] bg-white p-4 space-y-3">
                      <p className="text-xs text-[#57504B]">
                        Kies een collectie en voeg foto’s toe. Deze verschijnen direct bij <strong>Voorbeelden uit deze collectie</strong> op de website.
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                          {PICKER_CATEGORIES.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setPortfolioFilter(cat.id)}
                              className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                                portfolioFilter === cat.id
                                  ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                                  : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#57504B]'
                              }`}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {portfolioFilter === 'alles' && (
                          <select
                            value={uploadPortfolioCategory}
                            onChange={(e) =>
                              setUploadPortfolioCategory(
                                e.target.value as Exclude<
                                  LookbookCategory,
                                  'alles'
                                >
                              )
                            }
                            className="rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1.5 text-xs text-[#1D1917]"
                          >
                            <option value="rozenboeketten">
                              Bij Rozenboeketten
                            </option>
                            <option value="trosrozen">Bij Trosrozen</option>
                            <option value="mixed">Bij Mixed Bouquets</option>
                            <option value="extras">Bij Losse Extra’s</option>
                            <option value="bruiloften">Bij Bruiloften</option>
                            <option value="bloembasket">Bij Bloembasket</option>
                            <option value="eidbloemen">Bij Eid Bloemen</option>
                            <option value="moederdag">Bij Moederdag Bloemen</option>
                            <option value="valentijnsdag">Bij Valentijnsdagbloemen</option>
                          </select>
                        )}
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#5C1B28] px-3.5 py-2 text-xs font-medium text-[#FAF8F5] hover:bg-[#46131D]">
                          <Plus className="h-3.5 w-3.5" />
                          <span>Foto’s toevoegen</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleAddPortfolioUploads}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {filteredPortfolioPhotos.map((photo) => {
                        const availabilityStatus = isLookbookPhotoUnavailable(
                          photo,
                          draft.availability
                        );
                        return (
                        <div
                          key={photo.id}
                          className="flex gap-3 rounded-lg border border-[#E6E0D8] bg-white p-3"
                        >
                          <div className="flex shrink-0 flex-col items-center gap-1.5">
                            <img
                              src={photo.src}
                              alt={photo.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-24 w-20 rounded-md object-cover"
                            />
                            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2 py-1 text-[11px] font-medium text-[#1D1917] hover:bg-[#EFEAE2]">
                              <Upload className="h-3 w-3" />
                              <span>Vervang</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleDirectUpload(e, (dataUrl) =>
                                    commitNow((prev) => ({
                                      ...prev,
                                      lookbookPhotos: prev.lookbookPhotos.map(
                                        (p) =>
                                          p.id === photo.id
                                            ? { ...p, src: dataUrl }
                                            : p
                                      ),
                                    }))
                                  )
                                }
                                className="sr-only"
                              />
                            </label>
                          </div>

                          <div className="flex flex-1 flex-col gap-2">
                            <textarea
                              rows={2}
                              value={photo.title}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  lookbookPhotos: prev.lookbookPhotos.map((p) =>
                                    p.id === photo.id
                                      ? { ...p, title: e.target.value }
                                      : p
                                  ),
                                }))
                              }
                              className="w-full rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-xs font-medium text-[#1D1917]"
                            />
                            <textarea
                              rows={2}
                              value={photo.detail}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  lookbookPhotos: prev.lookbookPhotos.map((p) =>
                                    p.id === photo.id
                                      ? { ...p, detail: e.target.value }
                                      : p
                                  ),
                                }))
                              }
                              className="w-full rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-xs text-[#57504B]"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <select
                                value={photo.category}
                                onChange={(e) => {
                                  const nextCat = e.target.value as Exclude<
                                    LookbookCategory,
                                    'alles'
                                  >;
                                  updateDraft((prev) => ({
                                    ...prev,
                                    lookbookPhotos: prev.lookbookPhotos.map(
                                      (p) =>
                                        p.id === photo.id
                                          ? {
                                              ...p,
                                              category: nextCat,
                                              categoryLabel:
                                                LOOKBOOK_CATEGORY_LABELS[
                                                  nextCat
                                                ],
                                            }
                                          : p
                                    ),
                                  }));
                                }}
                                className="rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2 py-1 text-[11px] text-[#1D1917]"
                              >
                                <option value="rozenboeketten">
                                  Rozenboeketten
                                </option>
                                <option value="trosrozen">Trosrozen</option>
                                <option value="mixed">Mixed Bouquets</option>
                                <option value="extras">Losse Extra’s</option>
                                <option value="bruiloften">Bruiloften</option>
                                <option value="bloembasket">Bloembasket</option>
                                <option value="eidbloemen">Eid Bloemen</option>
                                <option value="moederdag">Moederdag Bloemen</option>
                                <option value="valentijnsdag">Valentijnsdagbloemen</option>
                              </select>
                              <button
                                type="button"
                                onClick={() =>
                                  commitNow((prev) => ({
                                    ...prev,
                                    lookbookPhotos: prev.lookbookPhotos.filter(
                                      (p) => p.id !== photo.id
                                    ),
                                  }))
                                }
                                aria-label="Verwijder foto"
                                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#9B3B2B] hover:bg-[#9B3B2B]/10"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Verwijder</span>
                              </button>
                            </div>
                            {availabilityStatus.unavailable && (
                              <p className="rounded bg-[#F7ECEA] px-2 py-1 text-[11px] font-medium leading-snug text-[#8A3022]">
                                Verborgen op de website zolang deze bloem op &ldquo;Niet beschikbaar&rdquo; staat.
                              </p>
                            )}
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ROZENBOEKETTEN */}
                {photoSubTab === 'rozen' && activeRoseColorObj && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6E0D8] bg-white p-4">
                      <div className="flex flex-wrap gap-2">
                        {draft.roseColors.map((color) => (
                          <button
                            key={color.id}
                            type="button"
                            onClick={() => setSelectedRoseColor(color.id)}
                            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium ${
                              selectedRoseColor === color.id
                                ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                                : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#1D1917]'
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/15"
                              style={{ backgroundColor: color.swatchHex }}
                            />
                            <span>{color.name}</span>
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#5C1B28] px-3 py-1.5 text-xs font-medium text-[#FAF8F5] hover:bg-[#46131D]">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload foto</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleDirectUpload(e, (dataUrl, cleanName) =>
                                void commitNow((prev) => ({
                                  ...prev,
                                  roseColors: prev.roseColors.map((c) =>
                                    c.id === activeRoseColorObj.id
                                      ? {
                                          ...c,
                                          images: [
                                            ...c.images,
                                            { src: dataUrl, caption: cleanName },
                                          ],
                                        }
                                      : c
                                  ),
                                }))
                              )
                            }
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {activeRoseColorObj.images.map((img, idx) => (
                        <div
                          key={`${img.src}-${idx}`}
                          className="flex gap-3 rounded-lg border border-[#E6E0D8] bg-white p-3"
                        >
                          <img
                            src={img.src}
                            alt={img.caption}
                            referrerPolicy="no-referrer"
                            className="h-24 w-20 shrink-0 rounded-md object-cover"
                          />
                          <div className="flex flex-1 flex-col justify-between gap-2">
                            <textarea
                              rows={2}
                              value={img.caption}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  roseColors: prev.roseColors.map((c) =>
                                    c.id === activeRoseColorObj.id
                                      ? {
                                          ...c,
                                          images: c.images.map((im, i) =>
                                            i === idx
                                              ? { ...im, caption: e.target.value }
                                              : im
                                          ),
                                        }
                                      : c
                                  ),
                                }))
                              }
                              className="w-full rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1.5 text-xs text-[#1D1917]"
                            />
                            <div className="flex flex-wrap items-center gap-1.5">
                              <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#5C1B28] bg-white px-2.5 py-1 text-[11px] font-medium text-[#5C1B28] hover:bg-[#5C1B28] hover:text-white">
                                <Upload className="h-3 w-3" />
                                <span>Upload foto</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) =>
                                    handleDirectUpload(e, (dataUrl) =>
                                      void commitNow((prev) => ({
                                        ...prev,
                                        roseColors: prev.roseColors.map((c) =>
                                          c.id === activeRoseColorObj.id
                                            ? {
                                                ...c,
                                                images: c.images.map((im, i) =>
                                                  i === idx
                                                    ? { ...im, src: dataUrl }
                                                    : im
                                                ),
                                              }
                                            : c
                                        ),
                                      }))
                                    )
                                  }
                                  className="sr-only"
                                />
                              </label>
                              {activeRoseColorObj.images.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void commitNow((prev) => ({
                                      ...prev,
                                      roseColors: prev.roseColors.map((c) =>
                                        c.id === activeRoseColorObj.id
                                          ? {
                                              ...c,
                                              images: c.images.filter(
                                                (_, i) => i !== idx
                                              ),
                                            }
                                          : c
                                      ),
                                    }))
                                  }
                                  className="ml-auto inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#9B3B2B] hover:bg-[#9B3B2B]/10"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* LOSSE EXTRA'S VOORBEELDFOTO'S */}
                {photoSubTab === 'producten' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {extrasExamplePhotos.map((photo) => (
                      <div
                        key={photo.id}
                        className="flex gap-3 rounded-lg border border-[#E6E0D8] bg-white p-3"
                      >
                        <img
                          src={photo.src}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="h-24 w-20 shrink-0 rounded-md object-cover"
                        />
                        <div className="flex flex-1 flex-col justify-between gap-2">
                          <textarea
                            rows={2}
                            value={photo.title}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                lookbookPhotos: prev.lookbookPhotos.map((p) =>
                                  p.id === photo.id
                                    ? { ...p, title: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-medium text-[#1D1917]"
                          />
                          <textarea
                            rows={2}
                            value={photo.detail}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                lookbookPhotos: prev.lookbookPhotos.map((p) =>
                                  p.id === photo.id
                                    ? { ...p, detail: e.target.value }
                                    : p
                                ),
                              }))
                            }
                            className="w-full rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-xs text-[#57504B]"
                          />
                          <div className="flex flex-wrap items-center gap-1.5">
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#5C1B28] bg-white px-2.5 py-1 text-[11px] font-medium text-[#5C1B28] hover:bg-[#5C1B28] hover:text-white">
                              <Upload className="h-3 w-3" />
                              <span>Upload foto</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleDirectUpload(e, (dataUrl) =>
                                    void commitNow((prev) => ({
                                      ...prev,
                                      lookbookPhotos: prev.lookbookPhotos.map(
                                        (p) =>
                                          p.id === photo.id
                                            ? { ...p, src: dataUrl }
                                            : p
                                      ),
                                    }))
                                  )
                                }
                                className="sr-only"
                              />
                            </label>
                            {extrasExamplePhotos.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  void commitNow((prev) => ({
                                    ...prev,
                                    lookbookPhotos: prev.lookbookPhotos.filter(
                                      (p) => p.id !== photo.id
                                    ),
                                  }))
                                }
                                aria-label="Verwijder foto"
                                className="ml-auto inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#9B3B2B] hover:bg-[#9B3B2B]/10"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* SEIZOENSCOLLECTIES VOORBEELDFOTO'S */}
                {photoSubTab === 'gelegenheden' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2 rounded-lg border border-[#E6E0D8] bg-white p-4">
                      {draft.occasions.map((occ) => (
                        <button
                          key={occ.id}
                          type="button"
                          onClick={() => setSelectedSeasonTab(occ.id)}
                          className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                            selectedSeasonTab === occ.id
                              ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                              : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#1D1917]'
                          }`}
                        >
                          {occ.title}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {seasonExamplePhotos.map((photo) => (
                        <div
                          key={photo.id}
                          className="flex gap-3 rounded-lg border border-[#E6E0D8] bg-white p-3"
                        >
                          <img
                            src={photo.src}
                            alt={photo.title}
                            referrerPolicy="no-referrer"
                            className="h-24 w-20 shrink-0 rounded-md object-cover"
                          />
                          <div className="flex flex-1 flex-col justify-between gap-2">
                            <textarea
                              rows={2}
                              value={photo.title}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  lookbookPhotos: prev.lookbookPhotos.map((p) =>
                                    p.id === photo.id
                                      ? { ...p, title: e.target.value }
                                      : p
                                  ),
                                }))
                              }
                              className="w-full rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-medium text-[#1D1917]"
                            />
                            <textarea
                              rows={2}
                              value={photo.detail}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  lookbookPhotos: prev.lookbookPhotos.map((p) =>
                                    p.id === photo.id
                                      ? { ...p, detail: e.target.value }
                                      : p
                                  ),
                                }))
                              }
                              className="w-full rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-xs text-[#57504B]"
                            />
                            <div className="flex flex-wrap items-center gap-1.5">
                              <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#5C1B28] bg-white px-2.5 py-1 text-[11px] font-medium text-[#5C1B28] hover:bg-[#5C1B28] hover:text-white">
                                <Upload className="h-3 w-3" />
                                <span>Upload foto</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) =>
                                    handleDirectUpload(e, (dataUrl) =>
                                      void commitNow((prev) => ({
                                        ...prev,
                                        lookbookPhotos: prev.lookbookPhotos.map(
                                          (p) =>
                                            p.id === photo.id
                                              ? { ...p, src: dataUrl }
                                              : p
                                        ),
                                      }))
                                    )
                                  }
                                  className="sr-only"
                                />
                              </label>
                              {seasonExamplePhotos.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void commitNow((prev) => ({
                                      ...prev,
                                      lookbookPhotos: prev.lookbookPhotos.filter(
                                        (p) => p.id !== photo.id
                                      ),
                                    }))
                                  }
                                  aria-label="Verwijder foto"
                                  className="ml-auto inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#9B3B2B] hover:bg-[#9B3B2B]/10"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* BRUILOFTEN */}
                {photoSubTab === 'bruiloften' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {draft.weddingGallery.map((photo, idx) => (
                        <div
                          key={`${photo.src}-${idx}`}
                          className="flex gap-3 rounded-lg border border-[#E6E0D8] bg-white p-3"
                        >
                          <img
                            src={photo.src}
                            alt={photo.title}
                            referrerPolicy="no-referrer"
                            className="h-24 w-20 shrink-0 rounded-md object-cover"
                          />
                          <div className="flex flex-1 flex-col justify-between gap-2">
                            <textarea
                              rows={2}
                              value={photo.title}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  weddingGallery: prev.weddingGallery.map(
                                    (w, i) =>
                                      i === idx
                                        ? { ...w, title: e.target.value }
                                        : w
                                  ),
                                }))
                              }
                              className="w-full rounded border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1.5 text-xs text-[#1D1917]"
                            />
                            <div className="flex flex-wrap items-center gap-1.5">
                              <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#5C1B28] bg-white px-2.5 py-1 text-[11px] font-medium text-[#5C1B28] hover:bg-[#5C1B28] hover:text-white">
                                <Upload className="h-3 w-3" />
                                <span>Upload foto</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) =>
                                    handleDirectUpload(e, (dataUrl) =>
                                      void commitNow((prev) => ({
                                        ...prev,
                                        weddingGallery: prev.weddingGallery.map(
                                          (w, i) =>
                                            i === idx
                                              ? { ...w, src: dataUrl }
                                              : w
                                        ),
                                      }))
                                    )
                                  }
                                  className="sr-only"
                                />
                              </label>
                              {draft.weddingGallery.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void commitNow((prev) => ({
                                      ...prev,
                                      weddingGallery: prev.weddingGallery.filter(
                                        (_, i) => i !== idx
                                      ),
                                    }))
                                  }
                                  className="ml-auto inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#9B3B2B] hover:bg-[#9B3B2B]/10"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {/* OVER ONS & LOGO */}
                {photoSubTab === 'over' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#E6E0D8] bg-white p-4">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#57504B]">
                        Foto bij Over ons verhaal
                      </p>
                      <div className="mt-3 flex items-center gap-4">
                        <img
                          src={draft.aboutPhotoSrc}
                          alt="Over ons foto"
                          referrerPolicy="no-referrer"
                          className="h-28 w-24 rounded-md object-cover"
                        />
                        <div className="flex flex-col gap-2">
                          <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#5C1B28] bg-white px-3 py-1.5 text-xs font-medium text-[#5C1B28] hover:bg-[#5C1B28] hover:text-white">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload foto</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                handleDirectUpload(e, (dataUrl) =>
                                  void commitNow((prev) => ({
                                    ...prev,
                                    aboutPhotoSrc: dataUrl,
                                  }))
                                )
                              }
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#E6E0D8] bg-white p-4">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#57504B]">
                        Logo afbeelding
                      </p>
                      <div className="mt-3 flex items-center gap-4">
                        <img
                          src={draft.logoSrc}
                          alt="Logo"
                          referrerPolicy="no-referrer"
                          className="h-28 w-24 rounded-md bg-white object-cover"
                        />
                        <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#5C1B28] px-3 py-1.5 text-xs font-medium text-[#5C1B28] hover:bg-[#5C1B28] hover:text-white">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload nieuw logo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleDirectUpload(e, (dataUrl) =>
                                void commitNow((prev) => ({
                                  ...prev,
                                  logoSrc: dataUrl,
                                }))
                              )
                            }
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: REVIEWS & TEKSTEN */}
            {activeTab === 'reviews' && (
              <div className="mt-6 space-y-6">
                {/* Reviews: Kind words from you (alleen verwijderen mogelijk) */}
                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                    Reviews (Kind words from you)
                  </p>
                  <p className="mt-1 text-xs text-[#786E67]">
                    Klanten kunnen zelf een review plaatsen op de voorpagina. Hier kun je reviews bekijken of verwijderen.
                  </p>

                  {draft.reviews.length === 0 ? (
                    <p className="mt-4 rounded-md border border-dashed border-[#D4CBC0] bg-[#FAF8F5] p-4 text-center text-xs text-[#786E67]">
                      Er staan momenteel geen reviews op de website.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {draft.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="flex items-start justify-between gap-3 rounded-md border border-[#E6E0D8] bg-[#FAF8F5] p-3.5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#1D1917]">
                              {rev.author}
                              {rev.occasion && (
                                <span className="font-normal text-[#786E67]">
                                  {' '}
                                  · {rev.occasion}
                                </span>
                              )}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#57504B]">
                              “{rev.text}”
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void commitNow((prev) => ({
                                ...prev,
                                reviews: prev.reviews.filter(
                                  (r) => r.id !== rev.id
                                ),
                              }))
                            }
                            aria-label="Verwijder review"
                            className="inline-flex shrink-0 items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium text-[#9B3B2B] hover:bg-[#9B3B2B]/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Verwijder</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bloemverzorging & Algemene Voorwaarden */}
                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5 space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                    Algemene Voorwaarden &amp; Bloemverzorging
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-[#57504B]">
                        Tips voor bloemverzorging (1 regel per punt)
                      </label>
                      <textarea
                        rows={5}
                        value={draft.texts.termsAndCare.careTips.join('\n')}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            texts: {
                              ...prev.texts,
                              termsAndCare: {
                                ...prev.texts.termsAndCare,
                                careTips: e.target.value.split('\n'),
                              },
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1D1917]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#57504B]">
                        Algemene voorwaarden (1 regel per punt)
                      </label>
                      <textarea
                        rows={5}
                        value={draft.texts.termsAndCare.termsItems.join('\n')}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            texts: {
                              ...prev.texts,
                              termsAndCare: {
                                ...prev.texts.termsAndCare,
                                termsItems: e.target.value.split('\n'),
                              },
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1D1917]"
                      />
                    </div>
                  </div>
                </div>

                {/* Over ons verhaal */}
                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                    Over ons verhaal &amp; pagina-uitleg
                  </p>
                  <textarea
                    rows={2}
                    value={draft.texts.about.heading}
                    onChange={(e) => updateAboutText('heading', e.target.value)}
                    placeholder="Titel verhaal"
                    className="w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1D1917]"
                  />
                  <textarea
                    rows={3}
                    value={draft.texts.about.paragraph1}
                    onChange={(e) =>
                      updateAboutText('paragraph1', e.target.value)
                    }
                    className="w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1D1917]"
                  />
                  <textarea
                    rows={3}
                    value={draft.texts.about.paragraph2}
                    onChange={(e) =>
                      updateAboutText('paragraph2', e.target.value)
                    }
                    className="w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1D1917]"
                  />
                </div>
              </div>
            )}

            {/* TAB 4: PRIJZEN */}
            {activeTab === 'prijzen' && (
              <div className="mt-6 space-y-5">
                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                    Actief tarief op de website
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        void commitNow((prev) => ({
                          ...prev,
                          prices: { ...prev.prices, activeSeason: 'standaard' },
                        }))
                      }
                      className={`rounded-md border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                        draft.prices.activeSeason === 'standaard'
                          ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                          : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#1D1917]'
                      }`}
                    >
                      Standaard prijzenlijst
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void commitNow((prev) => ({
                          ...prev,
                          prices: { ...prev.prices, activeSeason: 'valentijn' },
                        }))
                      }
                      className={`rounded-md border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                        draft.prices.activeSeason === 'valentijn'
                          ? 'border-[#5C1B28] bg-[#5C1B28] text-[#FAF8F5]'
                          : 'border-[#E6E0D8] bg-[#FAF8F5] text-[#1D1917]'
                      }`}
                    >
                      Seizoen / Valentijnsdag tarief
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                      Rozenboeketten prijzen (€)
                    </p>
                    <div className="inline-flex rounded-md border border-[#E6E0D8] bg-[#FAF8F5] p-0.5">
                      <button
                        type="button"
                        onClick={() => setEditPriceSeasonTab('standaard')}
                        className={`rounded px-2.5 py-1 text-xs font-medium ${
                          editPriceSeasonTab === 'standaard'
                            ? 'bg-white text-[#1D1917] shadow-xs'
                            : 'text-[#57504B]'
                        }`}
                      >
                        Standaard
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditPriceSeasonTab('valentijn')}
                        className={`rounded px-2.5 py-1 text-xs font-medium ${
                          editPriceSeasonTab === 'valentijn'
                            ? 'bg-white text-[#1D1917] shadow-xs'
                            : 'text-[#57504B]'
                        }`}
                      >
                        Valentijnsdag
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {ROSE_QUANTITIES.map((qty) => (
                      <div key={qty}>
                        <label className="block text-xs text-[#57504B]">
                          {qty} rozen (€)
                        </label>
                        <PriceInput
                          key={`${editPriceSeasonTab}-${qty}`}
                          value={draft.prices.roses[editPriceSeasonTab][qty]}
                          onChange={(nextPrice) =>
                            updateRosePrice(editPriceSeasonTab, qty, nextPrice)
                          }
                          className="mt-1 h-9 w-full rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 text-sm tabular-nums text-[#1D1917]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                      Extra’s &amp; Losse verkoop (€)
                    </p>
                    <div className="mt-3 space-y-2.5">
                      <label className="flex items-center justify-between gap-2 text-xs text-[#1D1917]">
                        <span>Losse sluier</span>
                        <PriceInput
                          value={draft.prices.standaloneExtras.losseSluier}
                          onChange={(nextPrice) =>
                            updateDraft((prev) => ({
                              ...prev,
                              prices: {
                                ...prev.prices,
                                standaloneExtras: {
                                  ...prev.prices.standaloneExtras,
                                  losseSluier: nextPrice,
                                },
                              },
                            }))
                          }
                          className="w-24 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-right text-sm tabular-nums"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 text-xs text-[#1D1917]">
                        <span>Los lint</span>
                        <PriceInput
                          value={draft.prices.standaloneExtras.losLint}
                          onChange={(nextPrice) =>
                            updateDraft((prev) => ({
                              ...prev,
                              prices: {
                                ...prev.prices,
                                standaloneExtras: {
                                  ...prev.prices.standaloneExtras,
                                  losLint: nextPrice,
                                },
                              },
                            }))
                          }
                          className="w-24 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-right text-sm tabular-nums"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 text-xs text-[#1D1917]">
                        <span>Sluier bij boeket</span>
                        <PriceInput
                          value={draft.prices.extrasWithBouquet.sluier}
                          onChange={(nextPrice) =>
                            updateDraft((prev) => ({
                              ...prev,
                              prices: {
                                ...prev.prices,
                                extrasWithBouquet: {
                                  ...prev.prices.extrasWithBouquet,
                                  sluier: nextPrice,
                                },
                              },
                            }))
                          }
                          className="w-24 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-right text-sm tabular-nums"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 text-xs text-[#1D1917]">
                        <span>Lint bij boeket</span>
                        <PriceInput
                          value={draft.prices.extrasWithBouquet.lint}
                          onChange={(nextPrice) =>
                            updateDraft((prev) => ({
                              ...prev,
                              prices: {
                                ...prev.prices,
                                extrasWithBouquet: {
                                  ...prev.prices.extrasWithBouquet,
                                  lint: nextPrice,
                                },
                              },
                            }))
                          }
                          className="w-24 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-right text-sm tabular-nums"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 text-xs text-[#1D1917]">
                        <span>Gipskruid naam</span>
                        <PriceInput
                          value={draft.prices.extrasWithBouquet.gipsnaam}
                          onChange={(nextPrice) =>
                            updateDraft((prev) => ({
                              ...prev,
                              prices: {
                                ...prev.prices,
                                extrasWithBouquet: {
                                  ...prev.prices.extrasWithBouquet,
                                  gipsnaam: nextPrice,
                                },
                              },
                            }))
                          }
                          className="w-24 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-right text-sm tabular-nums"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 text-xs text-[#1D1917]">
                        <span>Gipskruid rand</span>
                        <PriceInput
                          value={draft.prices.extrasWithBouquet.gipsrand}
                          onChange={(nextPrice) =>
                            updateDraft((prev) => ({
                              ...prev,
                              prices: {
                                ...prev.prices,
                                extrasWithBouquet: {
                                  ...prev.prices.extrasWithBouquet,
                                  gipsrand: nextPrice,
                                },
                              },
                            }))
                          }
                          className="w-24 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-right text-sm tabular-nums"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E6E0D8] bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1D1917]">
                      Vanaf-prijzen (€)
                    </p>
                    <div className="mt-3 space-y-2.5">
                      <label className="flex items-center justify-between gap-2 text-xs text-[#1D1917]">
                        <span>Trosrozen (vanaf)</span>
                        <PriceInput
                          value={draft.prices.startingPrices.trosrozen}
                          onChange={(nextPrice) =>
                            updateDraft((prev) => ({
                              ...prev,
                              prices: {
                                ...prev.prices,
                                startingPrices: {
                                  ...prev.prices.startingPrices,
                                  trosrozen: nextPrice,
                                },
                              },
                            }))
                          }
                          className="w-24 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-right text-sm tabular-nums"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 text-xs text-[#1D1917]">
                        <span>Mixed bouquets (vanaf)</span>
                        <PriceInput
                          value={draft.prices.startingPrices.mixed}
                          onChange={(nextPrice) =>
                            updateDraft((prev) => ({
                              ...prev,
                              prices: {
                                ...prev.prices,
                                startingPrices: {
                                  ...prev.prices.startingPrices,
                                  mixed: nextPrice,
                                },
                              },
                            }))
                          }
                          className="w-24 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-right text-sm tabular-nums"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 text-xs text-[#1D1917]">
                        <span>Bloemenmanden (vanaf)</span>
                        <PriceInput
                          value={draft.prices.startingPrices.manden}
                          onChange={(nextPrice) =>
                            updateDraft((prev) => ({
                              ...prev,
                              prices: {
                                ...prev.prices,
                                startingPrices: {
                                  ...prev.prices.startingPrices,
                                  manden: nextPrice,
                                },
                              },
                            }))
                          }
                          className="w-24 rounded-md border border-[#D4CBC0] bg-[#FAF8F5] px-2.5 py-1 text-right text-sm tabular-nums"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>

        <div className="mt-6 flex items-center justify-end border-t border-[#E6E0D8] pt-5">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-2 rounded-md bg-[#5C1B28] px-5 py-2.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#46131D] disabled:opacity-60"
          >
            {savedNotice ? (
              <>
                <Check className="h-4 w-4" />
                <span>Wijzigingen opgeslagen</span>
              </>
            ) : isSaving ? (
              <span>Opslaan...</span>
            ) : (
              <span>Opslaan &amp; toepassen</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
