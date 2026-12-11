import { addDays, formatRange, formatShortDay } from '@/lib/dates';
import { COPY_WEEKS, type CopyMode } from '@/lib/schedule';
import type { StagedSchedule } from '@/lib/staged';
import { useDialog } from '@/ui/dialog';

/**
 * "Copy a Week" into the staged schedule: asks which of the last COPY_WEEKS weeks to copy from,
 * then Replace/Merge when needed, then reports skips. Resolves to the copied week's label, or null.
 */
export function useCopyWeek(staged: StagedSchedule) {
  const { choose, notify } = useDialog();
  return async (targets: string[]): Promise<string | null> => {
    const assignments = staged.view?.assignments ?? [];
    const weeks = Array.from({ length: COPY_WEEKS }, (_, i) => {
      const weeksBack = i + 1;
      const sources = targets.map((d) => addDays(d, -7 * weeksBack));
      const range = sources.length === 1 ? formatShortDay(sources[0]) : formatRange(sources[0], sources[sources.length - 1]);
      return {
        weeksBack,
        label: `${weeksBack === 1 ? 'Last week' : `${weeksBack} weeks ago`} · ${range}`,
        shifts: assignments.filter((a) => sources.includes(a.date)).length,
      };
    }).filter((w) => w.shifts > 0);

    if (weeks.length === 0) {
      await notify('Nothing to copy', `There are no shifts in the last ${COPY_WEEKS} weeks.`);
      return null;
    }
    const week = await choose(
      'Copy from which week?',
      undefined,
      [
        ...weeks.map((w) => ({ label: `${w.label} (${w.shifts} ${w.shifts === 1 ? 'shift' : 'shifts'})`, value: w, color: 'blue' as const })),
        { label: 'Cancel', value: null },
      ],
      true,
    );
    if (!week) return null;

    const hasExisting = assignments.some((a) => targets.includes(a.date));
    const mode = hasExisting
      ? await choose<CopyMode>('This already has shifts', 'Replace them with the copied shifts, or merge the copied shifts in?', [
          { label: 'Cancel', value: null as unknown as CopyMode },
          { label: 'Merge', value: 'merge', color: 'blue' },
          { label: 'Replace', value: 'replace', color: 'red' },
        ])
      : 'replace';
    if (!mode) return null;

    const skipped = staged.copyWeek(targets, mode, week.weeksBack);
    if (skipped.length) {
      await notify(
        `Copied, ${skipped.length} skipped`,
        skipped.map((s) => `${formatShortDay(s.date)} · ${s.employeeName}: ${s.reason}`).join('\n'),
      );
    }
    return week.label;
  };
}
