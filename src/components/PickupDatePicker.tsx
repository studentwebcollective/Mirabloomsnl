import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BlockedDateRange,
  formatDutchDateLabel,
  isIsoDateBlocked,
} from '../data/catalog';

interface PickupDatePickerProps {
  id?: string;
  value: string;
  onChange: (nextIso: string) => void;
  blockedDates: BlockedDateRange[];
  placeholder?: string;
  bgClass?: string;
  allowBlockedDates?: boolean;
  minDate?: string;
  align?: 'left' | 'right';
  hasError?: boolean;
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maart',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Augustus',
  'September',
  'Oktober',
  'November',
  'December',
];

const WEEKDAY_HEADERS = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];

function toLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function PickupDatePicker({
  id,
  value,
  onChange,
  blockedDates,
  placeholder = 'Kies een datum',
  bgClass = 'bg-[#FAF8F5]',
  allowBlockedDates = false,
  minDate,
  align = 'left',
  hasError = false,
}: PickupDatePickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toLocalIso(today), [today]);

  const [viewYear, setViewYear] = useState(() => {
    if (value) {
      const y = Number(value.split('-')[0]);
      if (Number.isFinite(y)) return y;
    }
    return today.getFullYear();
  });
  const [viewMonth, setViewMonth] = useState(() => {
    if (value) {
      const m = Number(value.split('-')[1]);
      if (Number.isFinite(m)) return m - 1;
    }
    return today.getMonth();
  });

  // Clear previously selected date if admin later blocks it (customer pickers only)
  useEffect(() => {
    if (!allowBlockedDates && value && isIsoDateBlocked(value, blockedDates)) {
      onChange('');
    }
  }, [allowBlockedDates, value, blockedDates, onChange]);

  useEffect(() => {
    if (open && !value && minDate && minDate > todayIso) {
      const [y, m] = minDate.split('-').map(Number);
      if (Number.isFinite(y) && Number.isFinite(m)) {
        setViewYear(y);
        setViewMonth(m - 1);
      }
    }
  }, [open, value, minDate, todayIso]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const effectiveMinIso =
    minDate && minDate > todayIso ? minDate : todayIso;

  const isCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  const goPrevMonth = () => {
    if (isCurrentMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: {
      iso: string | null;
      day: number | null;
    }[] = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ iso: null, day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(viewMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      cells.push({ iso: `${viewYear}-${mStr}-${dStr}`, day: d });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthStartIso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`;
  const monthEndIso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-31`;
  const visibleBlockedRanges = useMemo(
    () =>
      blockedDates.filter((r) => {
        const end = r.endDate || r.startDate;
        return r.startDate <= monthEndIso && end >= monthStartIso;
      }),
    [blockedDates, monthStartIso, monthEndIso]
  );

  return (
    <div ref={containerRef} className={`relative ${open ? 'z-40' : ''}`}>
      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-invalid={hasError || undefined}
          className={`flex h-11 w-full items-center justify-between gap-2 rounded-md border ${
            hasError ? 'border-[#9B3B2B] ring-1 ring-[#9B3B2B]/30' : 'border-[#D4CBC0]'
          } ${bgClass} px-3.5 text-left text-sm transition-colors focus:border-[#5C1B28] focus:outline-none`}
        >
          <span
            className={`truncate ${
              value ? 'text-[#1D1917]' : 'text-[#9A9088]'
            }`}
          >
            {value ? formatDutchDateLabel(value) : placeholder}
          </span>
          <span className="flex shrink-0 items-center gap-1.5 text-[#786E67]">
            <Calendar className="h-4 w-4" />
          </span>
        </button>

        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            aria-label="Datum wissen"
            className="absolute right-9 inline-flex h-6 w-6 items-center justify-center rounded text-[#786E67] hover:bg-[#E6E0D8]/60 hover:text-[#1D1917]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Kies datum"
          className={`absolute z-40 mt-2 w-72 max-w-[calc(100vw-2.5rem)] rounded-lg border border-[#E6E0D8] bg-white p-3.5 shadow-xl sm:w-80 ${
            align === 'right' ? 'left-0 sm:left-auto sm:right-0' : 'left-0'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-3">
            <button
              type="button"
              onClick={goPrevMonth}
              disabled={isCurrentMonth}
              aria-label="Vorige maand"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E6E0D8] text-[#1D1917] transition-colors hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-[#1D1917]">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Volgende maand"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E6E0D8] text-[#1D1917] transition-colors hover:bg-[#FAF8F5]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase tracking-wider text-[#786E67]">
            {WEEKDAY_HEADERS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 text-center">
            {calendarCells.map((cell, idx) => {
              if (!cell.iso || !cell.day) {
                return <div key={`empty-${idx}`} className="h-9" />;
              }

              const isPast = cell.iso < effectiveMinIso;
              const blockedRange = isIsoDateBlocked(cell.iso, blockedDates);
              const isDisabled =
                isPast || (!allowBlockedDates && Boolean(blockedRange));
              const isSelected = value === cell.iso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isDisabled}
                  title={
                    blockedRange
                      ? blockedRange.reason || 'Niet beschikbaar op deze dag'
                      : isPast
                        ? minDate && cell.iso >= todayIso
                          ? 'Einddatum moet op of na de startdatum liggen'
                          : 'Datum ligt in het verleden'
                        : undefined
                  }
                  onClick={() => {
                    if (isDisabled || !cell.iso) return;
                    onChange(cell.iso);
                    setOpen(false);
                  }}
                  className={`flex h-9 w-full items-center justify-center rounded-md text-xs font-medium tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-[#5C1B28] font-semibold text-white'
                      : blockedRange
                        ? allowBlockedDates
                          ? 'bg-[#F7ECEA] text-[#8A3022] hover:bg-[#EFE0DC]'
                          : 'cursor-not-allowed bg-[#F7ECEA] text-[#9B3B2B]/55 line-through'
                        : isPast
                          ? 'cursor-not-allowed text-[#C7BEB5]'
                          : 'text-[#1D1917] hover:bg-[#F2EFEA]'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {visibleBlockedRanges.length > 0 && (
            <div className="mt-3 border-t border-[#E6E0D8] pt-2.5 text-[11px] text-[#786E67]">
              <p className="font-medium text-[#8A3022]">
                Niet beschikbaar deze maand:
              </p>
              <ul className="mt-1 space-y-0.5">
                {visibleBlockedRanges.map((r) => (
                  <li key={r.id}>
                    •{' '}
                    {r.startDate === (r.endDate || r.startDate)
                      ? formatDutchDateLabel(r.startDate)
                      : `${formatDutchDateLabel(r.startDate)} t/m ${formatDutchDateLabel(r.endDate || r.startDate)}`}
                    {r.reason ? ` (${r.reason})` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
