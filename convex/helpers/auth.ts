/**
 * Convex helper — shared auth & multi-tenancy helpers.
 *
 * Every query/mutation that touches tenant-scoped data must call
 * assertMembership() to enforce workspace isolation. Convex has no RLS,
 * so we enforce at the function level.
 *
 * Source: research/11-convex-architecture.md
 */
import type { QueryCtx, MutationCtx, GenericId } from 'convex/server';
import { auth } from '../auth.config';

export interface AuthContext {
  userId: GenericId<'users'>;
  workspaceId: GenericId<'workspaces'>;
  role: 'owner' | 'admin' | 'member' | 'viewer';
}

/**
 * Verify the caller is authenticated and a member of the given workspace.
 * Returns the auth context (userId, workspaceId, role) on success.
 * Throws Unauthorized otherwise.
 */
export async function assertMembership(
  ctx: QueryCtx | MutationCtx,
  workspaceId: GenericId<'workspaces'>,
): Promise<AuthContext> {
  const identity = await auth.getUserIdentity(ctx);
  if (!identity) {
    throw new Unauthorized('Not authenticated');
  }
  // Look up the user by their auth subject (email or tokenIdentifier)
  const email = identity.email;
  if (!email) {
    throw new Unauthorized('Identity has no email');
  }
  const user = await ctx.db
    .query('users')
    .withIndex('by_email', (q) => q.eq('email', email))
    .first();
  if (!user) {
    throw new Unauthorized('User not found');
  }
  const membership = await ctx.db
    .query('memberships')
    .withIndex('by_workspace_user', (q) =>
      q.eq('workspaceId', workspaceId).eq('userId', user._id),
    )
    .filter((q) => q.eq(q.field('deletedAt'), undefined))
    .first();
  if (!membership) {
    throw new Unauthorized('Not a member of this workspace');
  }
  return {
    userId: user._id,
    workspaceId,
    role: membership.role,
  };
}

/**
 * Require a minimum role. Use after assertMembership().
 */
export function requireRole(
  ctx: AuthContext,
  minRole: 'owner' | 'admin' | 'member' | 'viewer',
): void {
  const order = { owner: 4, admin: 3, member: 2, viewer: 1 };
  if (order[ctx.role] < order[minRole]) {
    throw new Unauthorized(`Requires ${minRole} role`);
  }
}

/**
 * Soft-delete a record by setting deletedAt.
 * Caller must have already verified membership.
 */
export async function softDelete(
  ctx: MutationCtx,
  table: string,
  id: GenericId<never>,
  userId: GenericId<'users'>,
): Promise<void> {
  await ctx.db.patch(id, {
    deletedAt: Date.now(),
    updatedBy: userId,
    updatedAt: Date.now(),
  });
  // table param reserved for future audit logging
  void table;
}

/**
 * Write an audit log entry.
 */
export async function writeAudit(
  ctx: MutationCtx,
  workspaceId: GenericId<'workspaces'>,
  entry: {
    userId?: GenericId<'users'>;
    action: string;
    entityType: string;
    entityId: string;
    before?: unknown;
    after?: unknown;
  },
): Promise<void> {
  await ctx.db.insert('auditLog', {
    workspaceId,
    userId: entry.userId,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId,
    before: entry.before,
    after: entry.after,
    at: Date.now(),
  });
}

/**
 * Build a searchText string from an object's searchable fields.
 * Used to denormalize for Convex search indexes.
 */
export function buildSearchText(parts: (string | undefined | null)[]): string {
  return parts.filter(Boolean).join(' ').toLowerCase();
}

/**
 * Error thrown when a caller is not authenticated or lacks permission.
 * Exported so callers and tests can use `instanceof Unauthorized` for
 * precise error handling instead of fragile string matching.
 */
export class Unauthorized extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'Unauthorized';
  }
}
