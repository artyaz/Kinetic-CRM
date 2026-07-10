/**
 * Kinetic-CRM Convex Schema
 *
 * Clean-room design — see research/08-data-model.md and research/11-convex-architecture.md.
 * Every tenant-scoped table carries workspaceId, deletedAt (soft delete),
 * and audit fields (createdAt, updatedAt, createdBy, updatedBy).
 * Convex has no RLS — multi-tenancy is enforced in every query/mutation
 * via a shared assertMembership() helper.
 *
 * License: Apache-2.0 (this schema is original work — not copied from any CRM)
 */
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

// ---------------------------------------------------------------------------
// Shared field helpers — keep every table consistent
// ---------------------------------------------------------------------------

const auditFields = {
  createdAt: v.number(),
  updatedAt: v.number(),
  createdBy: v.id('users'),
  updatedBy: v.id('users'),
};

const softDelete = {
  deletedAt: v.optional(v.number()),
};

const tenantScoped = {
  workspaceId: v.id('workspaces'),
  ...auditFields,
  ...softDelete,
};

// ---------------------------------------------------------------------------
// Tenancy & auth
// ---------------------------------------------------------------------------

export const workspaces = defineTable({
  name: v.string(),
  slug: v.string(),
  plan: v.union(
    v.literal('free'),
    v.literal('pro'),
    v.literal('business'),
    v.literal('enterprise'),
  ),
  settings: v.object({
    defaultCurrency: v.string(),
    defaultTimezone: v.string(),
    fiscalYearStart: v.string(),
  }),
  createdAt: v.number(),
  updatedAt: v.number(),
}).index('by_slug', ['slug']);

export const users = defineTable({
  // Convex Auth identity (see auth.config.ts)
  email: v.string(),
  name: v.string(),
  avatarUrl: v.optional(v.string()),
  role: v.union(
    v.literal('owner'),
    v.literal('admin'),
    v.literal('member'),
    v.literal('viewer'),
  ),
  timezone: v.string(),
  preferences: v.object({
    theme: v.union(v.literal('light'), v.literal('dark'), v.literal('auto')),
    sidebarCollapsed: v.boolean(),
    density: v.union(v.literal('compact'), v.literal('comfortable')),
    commandPaletteOpen: v.boolean(),
  }),
  lastSeenAt: v.optional(v.number()),
  createdAt: v.number(),
  updatedAt: v.number(),
}).index('by_email', ['email']);

export const memberships = defineTable({
  workspaceId: v.id('workspaces'),
  userId: v.id('users'),
  role: v.union(
    v.literal('owner'),
    v.literal('admin'),
    v.literal('member'),
    v.literal('viewer'),
  ),
  invitedBy: v.optional(v.id('users')),
  invitedAt: v.number(),
  acceptedAt: v.optional(v.number()),
  ...softDelete,
}).index('by_workspace_user', ['workspaceId', 'userId']);

export const sessions = defineTable({
  userId: v.id('users'),
  token: v.string(),
  expiresAt: v.number(),
  createdAt: v.number(),
}).index('by_token', ['token']);

export const apiKeys = defineTable({
  workspaceId: v.id('workspaces'),
  userId: v.id('users'),
  name: v.string(),
  // Hashed (never store raw key)
  hashedKey: v.string(),
  prefix: v.string(),
  lastUsedAt: v.optional(v.number()),
  expiresAt: v.optional(v.number()),
  createdAt: v.number(),
  revokedAt: v.optional(v.number()),
}).index('by_workspace', ['workspaceId']);

// ---------------------------------------------------------------------------
// Core CRM entities
// ---------------------------------------------------------------------------

export const companies = defineTable({
  ...tenantScoped,
  name: v.string(),
  domain: v.optional(v.string()),
  website: v.optional(v.string()),
  industry: v.optional(v.string()),
  size: v.optional(v.string()),
  foundedYear: v.optional(v.number()),
  description: v.optional(v.string()),
  addressLine1: v.optional(v.string()),
  addressLine2: v.optional(v.string()),
  city: v.optional(v.string()),
  state: v.optional(v.string()),
  postalCode: v.optional(v.string()),
  country: v.optional(v.string()),
  linkedinUrl: v.optional(v.string()),
  twitterHandle: v.optional(v.string()),
  // Owner (account manager)
  ownerId: v.optional(v.id('users')),
  // Custom fields stored as flexible object
  customFields: v.optional(v.record(v.string(), v.any())),
  // Denormalized for search
  searchText: v.string(),
})
  .index('by_workspace', ['workspaceId', 'deletedAt'])
  .index('by_name', ['workspaceId', 'name'])
  .index('by_domain', ['workspaceId', 'domain'])
  .index('by_owner', ['workspaceId', 'ownerId'])
  .searchIndex('search', {
    searchField: 'searchText',
    filterFields: ['workspaceId'],
  });

export const contacts = defineTable({
  ...tenantScoped,
  firstName: v.string(),
  lastName: v.string(),
  fullName: v.string(),
  email: v.optional(v.string()),
  emailSecondary: v.optional(v.string()),
  phone: v.optional(v.string()),
  phoneSecondary: v.optional(v.string()),
  title: v.optional(v.string()),
  companyId: v.optional(v.id('companies')),
  ownerId: v.optional(v.id('users')),
  linkedinUrl: v.optional(v.string()),
  twitterHandle: v.optional(v.string()),
  addressLine1: v.optional(v.string()),
  addressLine2: v.optional(v.string()),
  city: v.optional(v.string()),
  state: v.optional(v.string()),
  postalCode: v.optional(v.string()),
  country: v.optional(v.string()),
  birthday: v.optional(v.number()),
  avatarUrl: v.optional(v.string()),
  customFields: v.optional(v.record(v.string(), v.any())),
  // Denormalized for search
  searchText: v.string(),
  // Last interaction timestamp (for "stale contact" detection)
  lastActivityAt: v.optional(v.number()),
})
  .index('by_workspace', ['workspaceId', 'deletedAt'])
  .index('by_name', ['workspaceId', 'lastName', 'firstName'])
  .index('by_email', ['workspaceId', 'email'])
  .index('by_company', ['workspaceId', 'companyId'])
  .index('by_owner', ['workspaceId', 'ownerId'])
  .index('by_last_activity', ['workspaceId', 'lastActivityAt'])
  .searchIndex('search', {
    searchField: 'searchText',
    filterFields: ['workspaceId'],
  });

export const pipelines = defineTable({
  ...tenantScoped,
  name: v.string(),
  objectType: v.literal('deal'),
  // Stages stored as array of stage IDs (ordered)
  stageIds: v.array(v.id('stages')),
  isDefault: v.boolean(),
}).index('by_workspace', ['workspaceId', 'deletedAt']);

export const stages = defineTable({
  ...tenantScoped,
  pipelineId: v.id('pipelines'),
  name: v.string(),
  color: v.string(),
  order: v.number(),
  // Default probability for new deals in this stage (0-1)
  probability: v.number(),
  // Whether deals in this stage count as "won" / "lost"
  type: v.union(v.literal('open'), v.literal('won'), v.literal('lost')),
}).index('by_pipeline', ['workspaceId', 'pipelineId', 'order']);

export const deals = defineTable({
  ...tenantScoped,
  name: v.string(),
  pipelineId: v.id('pipelines'),
  stageId: v.id('stages'),
  // Amount stored as integer minor units (cents) + currency code
  amount: v.number(),
  currency: v.string(),
  // Probability 0-1 (defaults to stage probability)
  probability: v.number(),
  expectedCloseDate: v.optional(v.number()),
  actualCloseDate: v.optional(v.number()),
  ownerId: v.id('users'),
  companyId: v.optional(v.id('companies')),
  // Deal-contact relationships live in the `dealContacts` join table below
  // (single source of truth — see R-08). Use `isPrimary: true` there to mark
  // the primary contact. Do NOT duplicate as fields here.
  description: v.optional(v.string()),
  tags: v.array(v.string()),
  customFields: v.optional(v.record(v.string(), v.any())),
  searchText: v.string(),
  // Stage transitions log (for "time in stage" analytics)
  stageEnteredAt: v.number(),
})
  .index('by_workspace', ['workspaceId', 'deletedAt'])
  .index('by_pipeline_stage', ['workspaceId', 'pipelineId', 'stageId'])
  .index('by_owner', ['workspaceId', 'ownerId'])
  .index('by_company', ['workspaceId', 'companyId'])
  .index('by_close_date', ['workspaceId', 'expectedCloseDate'])
  .searchIndex('search', {
    searchField: 'searchText',
    filterFields: ['workspaceId'],
  });

// Join table for deal-contact — the SINGLE source of truth for which
// contacts are attached to a deal. Use `isPrimary: true` to mark the
// primary contact (one per deal, enforced in the upsert mutation).
export const dealContacts = defineTable({
  ...tenantScoped,
  dealId: v.id('deals'),
  contactId: v.id('contacts'),
  role: v.optional(v.string()),
  isPrimary: v.boolean(),
})
  .index('by_deal', ['workspaceId', 'dealId'])
  .index('by_deal_primary', ['workspaceId', 'dealId', 'isPrimary'])
  .index('by_contact', ['workspaceId', 'contactId']);

export const stageTransitions = defineTable({
  ...tenantScoped,
  dealId: v.id('deals'),
  fromStageId: v.optional(v.id('stages')),
  toStageId: v.id('stages'),
  at: v.number(),
  byUserId: v.id('users'),
}).index('by_deal', ['workspaceId', 'dealId', 'at']);

// ---------------------------------------------------------------------------
// Activity / timeline
// ---------------------------------------------------------------------------

export const activities = defineTable({
  ...tenantScoped,
  type: v.union(
    v.literal('email'),
    v.literal('call'),
    v.literal('meeting'),
    v.literal('note'),
    v.literal('task'),
    v.literal('file'),
    v.literal('stage_change'),
    v.literal('creation'),
    v.literal('update'),
    v.literal('custom'),
  ),
  // Polymorphic parent — what this activity is attached to
  parentType: v.union(
    v.literal('contact'),
    v.literal('company'),
    v.literal('deal'),
    v.literal('task'),
  ),
  parentId: v.string(),
  // Who performed the activity
  userId: v.optional(v.id('users')),
  // Activity body / content
  subject: v.optional(v.string()),
  body: v.optional(v.string()),
  // Timestamps of the activity itself (vs audit timestamps)
  occurredAt: v.number(),
  durationSeconds: v.optional(v.number()),
  // For emails
  direction: v.optional(v.union(v.literal('inbound'), v.literal('outbound'))),
  fromAddress: v.optional(v.string()),
  toAddresses: v.optional(v.array(v.string())),
  // For files
  fileId: v.optional(v.id('_storage')),
  fileName: v.optional(v.string()),
  fileSize: v.optional(v.number()),
  // For calls (transcript)
  transcript: v.optional(v.string()),
  // Metadata
  metadata: v.optional(v.record(v.string(), v.any())),
})
  .index('by_parent', ['workspaceId', 'parentType', 'parentId', 'occurredAt'])
  .index('by_user', ['workspaceId', 'userId', 'occurredAt'])
  .index('by_type', ['workspaceId', 'type', 'occurredAt'])
  .index('by_workspace_time', ['workspaceId', 'occurredAt'])
  .searchIndex('search', {
    searchField: 'body',
    filterFields: ['workspaceId', 'parentType'],
  });

export const notes = defineTable({
  ...tenantScoped,
  parentType: v.union(
    v.literal('contact'),
    v.literal('company'),
    v.literal('deal'),
  ),
  parentId: v.string(),
  body: v.string(), // Markdown
  userId: v.id('users'),
  pinned: v.boolean(),
})
  .index('by_parent', ['workspaceId', 'parentType', 'parentId'])
  .index('by_pinned', ['workspaceId', 'parentType', 'parentId', 'pinned']);

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export const tasks = defineTable({
  ...tenantScoped,
  title: v.string(),
  description: v.optional(v.string()),
  status: v.union(
    v.literal('todo'),
    v.literal('in_progress'),
    v.literal('done'),
    v.literal('cancelled'),
  ),
  priority: v.union(
    v.literal('low'),
    v.literal('medium'),
    v.literal('high'),
    v.literal('urgent'),
  ),
  assigneeId: v.optional(v.id('users')),
  dueDate: v.optional(v.number()),
  completedAt: v.optional(v.number()),
  // Polymorphic link
  parentType: v.optional(
    v.union(v.literal('contact'), v.literal('company'), v.literal('deal')),
  ),
  parentId: v.optional(v.string()),
  tags: v.array(v.string()),
})
  .index('by_workspace', ['workspaceId', 'deletedAt'])
  .index('by_assignee', ['workspaceId', 'assigneeId', 'status', 'dueDate'])
  .index('by_status', ['workspaceId', 'status', 'dueDate'])
  .index('by_parent', ['workspaceId', 'parentType', 'parentId']);

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

export const tags = defineTable({
  ...tenantScoped,
  name: v.string(),
  color: v.string(),
}).index('by_workspace_name', ['workspaceId', 'name']);

export const taggings = defineTable({
  ...tenantScoped,
  tagId: v.id('tags'),
  parentType: v.union(
    v.literal('contact'),
    v.literal('company'),
    v.literal('deal'),
    v.literal('task'),
  ),
  parentId: v.string(),
}).index('by_parent', ['workspaceId', 'parentType', 'parentId']);

// ---------------------------------------------------------------------------
// Custom objects / fields (clean-room reimplementation of Twenty's model)
// ---------------------------------------------------------------------------

export const customObjects = defineTable({
  ...tenantScoped,
  name: v.string(), // display name e.g. "Job Posting"
  singularName: v.string(), // "Job Posting"
  pluralName: v.string(), // "Job Postings"
  slug: v.string(), // URL-safe key e.g. "jobPostings"
  icon: v.string(), // Lucide icon name
  description: v.optional(v.string()),
}).index('by_workspace_slug', ['workspaceId', 'slug']);

export const customFields = defineTable({
  ...tenantScoped,
  objectId: v.union(
    v.id('customObjects'),
    v.literal('contact'),
    v.literal('company'),
    v.literal('deal'),
    v.literal('task'),
  ),
  key: v.string(), // field key
  label: v.string(),
  type: v.union(
    v.literal('text'),
    v.literal('longtext'),
    v.literal('number'),
    v.literal('boolean'),
    v.literal('date'),
    v.literal('datetime'),
    v.literal('select'),
    v.literal('multiselect'),
    v.literal('url'),
    v.literal('email'),
    v.literal('phone'),
    v.literal('currency'),
    v.literal('percent'),
    v.literal('user'),
    v.literal('record_link'),
    v.literal('formula'),
  ),
  // For select/multiselect
  options: v.optional(v.array(v.string())),
  // For record_link
  linkObjectType: v.optional(v.string()),
  // For formula (restricted expression DSL)
  formula: v.optional(v.string()),
  required: v.boolean(),
  unique: v.boolean(),
  defaultValue: v.optional(v.any()),
  order: v.number(),
}).index('by_object', ['workspaceId', 'objectId', 'order']);

export const customFieldValues = defineTable({
  ...tenantScoped,
  customFieldId: v.id('customFields'),
  parentType: v.string(),
  parentId: v.string(),
  value: v.any(),
}).index('by_field_parent', ['workspaceId', 'customFieldId', 'parentId']);

// ---------------------------------------------------------------------------
// Cross-record relations (typed directional links)
// ---------------------------------------------------------------------------

export const relations = defineTable({
  ...tenantScoped,
  fromType: v.union(
    v.literal('contact'),
    v.literal('company'),
    v.literal('deal'),
    v.literal('task'),
    v.literal('customObject'),
  ),
  fromId: v.string(),
  toType: v.union(
    v.literal('contact'),
    v.literal('company'),
    v.literal('deal'),
    v.literal('task'),
    v.literal('customObject'),
  ),
  toId: v.string(),
  relationType: v.string(), // e.g. "reports_to", "works_at", "referral"
  inverseLabel: v.optional(v.string()),
}).index('by_from', ['workspaceId', 'fromType', 'fromId']);

// ---------------------------------------------------------------------------
// Views & filters
// ---------------------------------------------------------------------------

export const views = defineTable({
  ...tenantScoped,
  name: v.string(),
  objectType: v.union(
    v.literal('contact'),
    v.literal('company'),
    v.literal('deal'),
    v.literal('task'),
    v.literal('customObject'),
  ),
  // JSON DSL describing filter, sort, columns
  filter: v.array(v.any()),
  sort: v.array(
    v.object({
      field: v.string(),
      direction: v.union(v.literal('asc'), v.literal('desc')),
    }),
  ),
  columns: v.array(
    v.object({
      field: v.string(),
      width: v.optional(v.number()),
      hidden: v.boolean(),
    }),
  ),
  // Owner of the view (personal) or null for shared
  ownerId: v.optional(v.id('users')),
  isShared: v.boolean(),
  starredBy: v.array(v.id('users')),
}).index('by_object_owner', ['workspaceId', 'objectType', 'ownerId']);

// ---------------------------------------------------------------------------
// Integrations & webhooks
// ---------------------------------------------------------------------------

export const integrations = defineTable({
  ...tenantScoped,
  type: v.union(
    v.literal('google'),
    v.literal('microsoft'),
    v.literal('slack'),
    v.literal('stripe'),
    v.literal('twilio'),
    v.literal('resend'),
    v.literal('hubspot'),
  ),
  // Encrypted OAuth tokens (or API keys for non-OAuth)
  encryptedAccessToken: v.optional(v.string()),
  encryptedRefreshToken: v.optional(v.string()),
  expiresAt: v.optional(v.number()),
  // User who connected it
  connectedById: v.id('users'),
  // Provider-specific config
  config: v.record(v.string(), v.any()),
  status: v.union(
    v.literal('active'),
    v.literal('error'),
    v.literal('revoked'),
  ),
  lastSyncAt: v.optional(v.number()),
}).index('by_workspace_type', ['workspaceId', 'type']);

export const webhooks = defineTable({
  ...tenantScoped,
  url: v.string(),
  events: v.array(v.string()),
  // HMAC signing secret, stored encrypted at rest (AES-GCM via the same
  // envelope-encryption helper used by integrations.encryptedAccessToken and
  // apiKeys.hashedKey). The plaintext is shown once at creation time and
  // never persisted. See convex/helpers/crypto.ts (to be added).
  encryptedSecret: v.string(),
  // Short non-secret prefix so the UI can display "wh_live_abc..." without
  // decrypting.
  secretPrefix: v.string(),
  isActive: v.boolean(),
}).index('by_workspace', ['workspaceId', 'isActive']);

export const webhookDeliveries = defineTable({
  ...tenantScoped,
  webhookId: v.id('webhooks'),
  event: v.string(),
  payload: v.string(),
  status: v.union(
    v.literal('pending'),
    v.literal('delivered'),
    v.literal('failed'),
  ),
  attempts: v.number(),
  nextAttemptAt: v.number(),
  lastResponseCode: v.optional(v.number()),
  lastResponseBody: v.optional(v.string()),
})
  .index('by_pending', ['workspaceId', 'status', 'nextAttemptAt'])
  .index('by_webhook', ['workspaceId', 'webhookId']);

// ---------------------------------------------------------------------------
// Notifications & presence (realtime features)
// ---------------------------------------------------------------------------

export const notifications = defineTable({
  ...tenantScoped,
  userId: v.id('users'),
  type: v.string(),
  title: v.string(),
  body: v.optional(v.string()),
  link: v.optional(v.string()),
  readAt: v.optional(v.number()),
})
  .index('by_user_unread', ['workspaceId', 'userId', 'readAt'])
  .index('by_user_time', ['workspaceId', 'userId']);

export const presence = defineTable({
  workspaceId: v.id('workspaces'),
  userId: v.id('users'),
  // What the user is currently viewing (for live cursors)
  targetType: v.optional(v.string()),
  targetId: v.optional(v.string()),
  // Heartbeat — TTL handled by scheduled job that prunes entries older than 30s
  lastHeartbeatAt: v.number(),
}).index('by_workspace_target', ['workspaceId', 'targetType', 'targetId']);

// ---------------------------------------------------------------------------
// Audit & uploads
// ---------------------------------------------------------------------------

export const auditLog = defineTable({
  workspaceId: v.id('workspaces'),
  userId: v.optional(v.id('users')),
  action: v.string(), // e.g. "contact.create", "deal.stage_change"
  entityType: v.string(),
  entityId: v.string(),
  before: v.optional(v.any()),
  after: v.optional(v.any()),
  at: v.number(),
  ip: v.optional(v.string()),
  userAgent: v.optional(v.string()),
})
  .index('by_workspace_time', ['workspaceId', 'at'])
  .index('by_entity', ['workspaceId', 'entityType', 'entityId'])
  .index('by_user', ['workspaceId', 'userId', 'at']);

export const uploads = defineTable({
  ...tenantScoped,
  fileId: v.id('_storage'),
  filename: v.string(),
  mimeType: v.string(),
  size: v.number(),
  uploadedById: v.id('users'),
  // Polymorphic attachment
  parentType: v.optional(v.string()),
  parentId: v.optional(v.string()),
}).index('by_workspace', ['workspaceId']);

// ---------------------------------------------------------------------------
// Rollups (cached analytics — refreshed by scheduled jobs)
// ---------------------------------------------------------------------------

export const rollups = defineTable({
  workspaceId: v.id('workspaces'),
  metric: v.string(), // e.g. "revenue_forecast", "deal_count_by_stage"
  period: v.string(), // e.g. "2024-Q1", "2024-01", "all"
  // Bucket key — for grouped metrics (e.g. owner id, stage id)
  bucket: v.optional(v.string()),
  value: v.number(),
  computedAt: v.number(),
})
  .index('by_workspace_metric_period', ['workspaceId', 'metric', 'period'])
  .index('by_workspace_metric_bucket', ['workspaceId', 'metric', 'bucket']);

// ---------------------------------------------------------------------------
// Schema export
// ---------------------------------------------------------------------------

export default defineSchema({
  workspaces,
  users,
  memberships,
  sessions,
  apiKeys,
  companies,
  contacts,
  pipelines,
  stages,
  deals,
  dealContacts,
  stageTransitions,
  activities,
  notes,
  tasks,
  tags,
  taggings,
  customObjects,
  customFields,
  customFieldValues,
  relations,
  views,
  integrations,
  webhooks,
  webhookDeliveries,
  notifications,
  presence,
  auditLog,
  uploads,
  rollups,
});
