// ONE BLOCK OF `ECONOMY` (T7.3 of the principles fix): assembled in `../economy.ts`, in the key order the literal always had.
// The essays that stood here moved out verbatim → docs/notes/economy/dynasty.md#the-dynasty-block

/** ⭐⭐⭐ THE DYNASTY (v86, wave 10 T3 – docs/specs/the-dynasty-2026-09.md §7). His ruling, 22.09:
 *  «наследственность темперамента – можно и забенчить, мне кажется».
 *
 *  ⚠ dynasty: ONE NUMBER AND ONE AXIS, and both halves of that are decisions.
 *  ⚠⚠ dynasty: IT RE-MAPS A DRAW AND NEVER ADDS ONE.
 *  ⚠ dynasty: DRAFTED AT 0.65 AND THE BENCH CONFIRMS IT (T7 §1, N=400, §8 row 1).
 *  → docs/notes/economy/dynasty.md#dynasty
 */
export const dynasty = {
  /** the chance a daughter takes her mother's openness pole; the rest takes the opposite */
  opennessLean: 0.65,
  /** ⭐ r54 step 4 – WHAT THE PAPERS CALL A LONG LAYOFF: months, not a year (his 19.12: «12 недель… достаточно долгий»). Measured 18.12: 26 % of careers have one this long, the longest in 180 is 22 weeks. */
  longLayoffWeeks: 12,
  /** ⭐ r54 step 8 – HER MOTHER'S COURTS (§4.5 variant В, his 19.12 «настоящая плюшка»): the share taken off the COURT half of the
   *  weekly training bill while the daughter is a junior, by the best academy rung the mother owned. Land alone is absent on purpose –
   *  a plot is not a court, so `academy-land` gives nothing. Sized by the bench, prediction and measurement in
   *  docs/specs/mother-echoes-2026-12.md §4.5.1. */
  herCourtsShare: { 'academy-courts': 0.5, 'academy-building': 0.75 },
} as const
