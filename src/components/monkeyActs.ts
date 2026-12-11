import { flipAt } from './monkeyFlip'
import type { Pose } from './monkeyPose'
import { swingAt } from './monkeySwing'

/**
 * Apans nummer i extranumret (Encore.tsx): i det ena griper den ringen med handen (monkeySwing.ts)
 * och i det andra slår den en volt och trär svansen genom ringen (monkeyFlip.ts).
 */
export type Act = 'swing' | 'flip'

/** Hela hållningen i ett av numren vid en tid, i sekunder från avstampet. */
export function poseAt(act: Act, time: number): Pose {
  return act === 'flip' ? flipAt(time) : swingAt(time)
}

export { AT_REST } from './monkeySwing'
