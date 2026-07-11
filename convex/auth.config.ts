/**
 * Convex auth config.
 *
 * NOTE: This is a stub. Full auth (Convex Auth with password + Google OAuth)
 * will be wired up in a subsequent PR. For now, we expose a placeholder
 * `auth` object so queries/mutations can call `auth.getUserIdentity(ctx)`.
 *
 * See: research/11-convex-architecture.md, research/06-legal-clean-room.md
 */
import type { QueryCtx, MutationCtx } from './_generated/server';

export const auth = {
  /**
   * Get the authenticated user identity from the Convex context.
   * Stub — returns null until auth is wired up.
   */
  async getUserIdentity(_ctx: QueryCtx | MutationCtx): Promise<{
    subject: string;
    email?: string;
    name?: string;
  } | null> {
    return null;
  },
};
