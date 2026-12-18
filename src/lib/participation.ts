/**
 * Participation rules: one UHP event and one Social Justice (SJ) event per academic year
 * (1 Aug – 31 Jul). The real backend computes this; the demo backend reuses it.
 */

export const REQUIREMENTS = ['UHP', 'SJ'] as const;
export type Requirement = (typeof REQUIREMENTS)[number];

export const REQUIREMENT_LABEL: Record<Requirement, string> = {
  UHP: 'UHP Event',
  SJ: 'Social Justice Event',
};

export interface RequirementStatus {
  requirement: Requirement;
  complete: boolean;
  eventTitle: string | null;
  date: Date | null;
}

export interface Attended {
  requirement: Requirement;
  title: string;
  startsAt: Date;
}

/** Academic year containing `now`, as a half-open range [start, end). */
export function academicYearBounds(now: Date): { start: Date; end: Date } {
  const startYear = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  return { start: new Date(startYear, 7, 1), end: new Date(startYear + 1, 7, 1) };
}

export function participationStatus(attended: Attended[], now: Date): RequirementStatus[] {
  const { start, end } = academicYearBounds(now);
  const inYear = attended
    .filter((a) => a.startsAt >= start && a.startsAt < end)
    .sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime());
  return REQUIREMENTS.map((requirement) => {
    const match = inYear.find((a) => a.requirement === requirement);
    return {
      requirement,
      complete: match !== undefined,
      eventTitle: match?.title ?? null,
      date: match?.startsAt ?? null,
    };
  });
}

export const isFullyComplete = (statuses: RequirementStatus[]) => statuses.every((s) => s.complete);
