/**
 * Chat bots to ignore by name when "Ignore chat bots" is on: none was seen on SOOP, whose
 * automatic lines are notices without a message. A room's own bot goes in the user's list,
 * `settings.extraBots`.
 */
export const SOOP_BOTS: readonly string[] = [];
export const COMMON_BOTS = new Set<string>(SOOP_BOTS.map((b) => b.toLowerCase()));
