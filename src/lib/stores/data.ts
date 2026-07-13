/**
 * Kinetic-CRM Data Layer
 *
 * This is the single source of truth for all CRM data. It mirrors the
 * Convex schema (convex/schema.ts) exactly — when Convex is wired up,
 * swap this file for convex-svelte reactive queries and nothing else changes.
 *
 * Source: research/08-data-model.md, research/11-convex-architecture.md,
 *         research/twenty-01 through twenty-16
 */

// ============================================================================
// Types — mirror Convex schema exactly
// ============================================================================

export interface Workspace {
  _id: string;
  name: string;
  slug: string;
  plan: 'free' | 'pro' | 'business' | 'enterprise';
  settings: {
    defaultCurrency: string;
    defaultTimezone: string;
    fiscalYearStart: string;
  };
  createdAt: number;
  updatedAt: number;
}

export interface User {
  _id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  timezone: string;
  preferences: {
    theme: 'light' | 'dark' | 'auto';
    sidebarCollapsed: boolean;
    density: 'compact' | 'comfortable';
  };
  lastSeenAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Company {
  _id: string;
  workspaceId: string;
  name: string;
  domain?: string;
  website?: string;
  industry?: string;
  size?: string;
  foundedYear?: number;
  description?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  linkedinUrl?: string;
  ownerId?: string;
  customFields?: Record<string, unknown>;
  searchText: string;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
}

export interface Contact {
  _id: string;
  workspaceId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email?: string;
  phone?: string;
  title?: string;
  companyId?: string;
  ownerId?: string;
  linkedinUrl?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  country?: string;
  avatarUrl?: string;
  customFields?: Record<string, unknown>;
  searchText: string;
  lastActivityAt?: number;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
}

export interface Stage {
  _id: string;
  workspaceId: string;
  pipelineId: string;
  name: string;
  color: string;
  order: number;
  probability: number;
  type: 'open' | 'won' | 'lost';
}

export interface Pipeline {
  _id: string;
  workspaceId: string;
  name: string;
  objectType: 'deal';
  stageIds: string[];
  isDefault: boolean;
}

export interface Deal {
  _id: string;
  workspaceId: string;
  name: string;
  pipelineId: string;
  stageId: string;
  amount: number;
  currency: string;
  probability: number;
  expectedCloseDate?: number;
  actualCloseDate?: number;
  ownerId: string;
  companyId?: string;
  primaryContactId?: string;
  contactIds: string[];
  description?: string;
  tags: string[];
  customFields?: Record<string, unknown>;
  searchText: string;
  stageEnteredAt: number;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
}

export interface Task {
  _id: string;
  workspaceId: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigneeId?: string;
  dueDate?: number;
  completedAt?: number;
  parentType?: 'contact' | 'company' | 'deal';
  parentId?: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
}

export interface Activity {
  _id: string;
  workspaceId: string;
  type:
    | 'email'
    | 'call'
    | 'meeting'
    | 'note'
    | 'task'
    | 'file'
    | 'stage_change'
    | 'creation'
    | 'update'
    | 'custom';
  parentType: 'contact' | 'company' | 'deal' | 'task';
  parentId: string;
  userId?: string;
  subject?: string;
  body?: string;
  occurredAt: number;
  durationSeconds?: number;
  direction?: 'inbound' | 'outbound';
  fromAddress?: string;
  toAddresses?: string[];
  metadata?: Record<string, unknown>;
  createdAt: number;
}

export interface Note {
  _id: string;
  workspaceId: string;
  parentType: 'contact' | 'company' | 'deal';
  parentId: string;
  body: string;
  userId: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Tag {
  _id: string;
  workspaceId: string;
  name: string;
  color: string;
}

export interface View {
  _id: string;
  workspaceId: string;
  name: string;
  objectType: 'contact' | 'company' | 'deal' | 'task';
  filter: unknown[];
  sort: { field: string; direction: 'asc' | 'desc' }[];
  columns: { field: string; width?: number; hidden: boolean }[];
  ownerId?: string;
  isShared: boolean;
}

export interface Webhook {
  _id: string;
  workspaceId: string;
  url: string;
  events: string[];
  encryptedSecret: string;
  secretPrefix: string;
  isActive: boolean;
  createdAt: number;
}

export interface ApiKey {
  _id: string;
  workspaceId: string;
  name: string;
  hashedKey: string;
  prefix: string;
  lastUsedAt?: number;
  expiresAt?: number;
  createdAt: number;
  revokedAt?: number;
}

export interface Integration {
  _id: string;
  workspaceId: string;
  type:
    | 'google'
    | 'microsoft'
    | 'slack'
    | 'stripe'
    | 'twilio'
    | 'resend'
    | 'hubspot';
  encryptedAccessToken?: string;
  encryptedRefreshToken?: string;
  expiresAt?: number;
  connectedById: string;
  config: Record<string, unknown>;
  status: 'active' | 'error' | 'revoked';
  lastSyncAt?: number;
}

export interface Notification {
  _id: string;
  workspaceId: string;
  userId: string;
  type: string;
  title: string;
  body?: string;
  link?: string;
  readAt?: number | undefined;
  createdAt: number;
}

// ============================================================================
// Mock Data — realistic CRM records
// ============================================================================

const now = Date.now();
const day = 86_400_000;
const hr = 3_600_000;

export const currentUser: User = {
  _id: 'u_1',
  email: 'achmilenko58@gmail.com',
  name: 'Artem Azmiev',
  role: 'owner',
  timezone: 'Europe/Kiev',
  preferences: {
    theme: 'light',
    sidebarCollapsed: false,
    density: 'comfortable',
  },
  lastSeenAt: now,
  createdAt: now - 90 * day,
  updatedAt: now,
};

export const workspace: Workspace = {
  _id: 'ws_1',
  name: 'Kinetic',
  slug: 'kinetic',
  plan: 'free',
  settings: {
    defaultCurrency: 'USD',
    defaultTimezone: 'Europe/Kiev',
    fiscalYearStart: 'January',
  },
  createdAt: now - 90 * day,
  updatedAt: now,
};

export const companies: Company[] = [
  {
    _id: 'co_1',
    workspaceId: 'ws_1',
    name: 'Acme Corp',
    domain: 'acme.com',
    website: 'https://acme.com',
    industry: 'Manufacturing',
    size: '201-500',
    foundedYear: 2005,
    city: 'San Francisco',
    state: 'CA',
    country: 'USA',
    ownerId: 'u_1',
    searchText: 'acme corp manufacturing',
    createdAt: now - 90 * day,
    updatedAt: now - 2 * day,
  },
  {
    _id: 'co_2',
    workspaceId: 'ws_1',
    name: 'Globex Inc',
    domain: 'globex.com',
    website: 'https://globex.com',
    industry: 'Technology',
    size: '501-1000',
    foundedYear: 2010,
    city: 'New York',
    state: 'NY',
    country: 'USA',
    ownerId: 'u_1',
    searchText: 'globex inc technology',
    createdAt: now - 60 * day,
    updatedAt: now - 5 * day,
  },
  {
    _id: 'co_3',
    workspaceId: 'ws_1',
    name: 'Initech',
    domain: 'initech.com',
    website: 'https://initech.com',
    industry: 'Software',
    size: '51-200',
    foundedYear: 2015,
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    ownerId: 'u_1',
    searchText: 'initech software',
    createdAt: now - 45 * day,
    updatedAt: now - day,
  },
  {
    _id: 'co_4',
    workspaceId: 'ws_1',
    name: 'Umbrella LLC',
    domain: 'umbrella.com',
    website: 'https://umbrella.com',
    industry: 'Pharmaceuticals',
    size: '1001-5000',
    foundedYear: 1998,
    city: 'Boston',
    state: 'MA',
    country: 'USA',
    ownerId: 'u_1',
    searchText: 'umbrella llc pharmaceuticals',
    createdAt: now - 30 * day,
    updatedAt: now - 3 * day,
  },
  {
    _id: 'co_5',
    workspaceId: 'ws_1',
    name: 'Stark Industries',
    domain: 'stark.com',
    website: 'https://stark.com',
    industry: 'Defense',
    size: '5000+',
    foundedYear: 1985,
    city: 'Los Angeles',
    state: 'CA',
    country: 'USA',
    ownerId: 'u_1',
    searchText: 'stark industries defense',
    createdAt: now - 15 * day,
    updatedAt: now - 6 * hr,
  },
];

export const contacts: Contact[] = [
  {
    _id: 'ct_1',
    workspaceId: 'ws_1',
    firstName: 'Alice',
    lastName: 'Chen',
    fullName: 'Alice Chen',
    email: 'alice.chen@acme.com',
    phone: '+1 (415) 555-0101',
    title: 'VP of Engineering',
    companyId: 'co_1',
    ownerId: 'u_1',
    searchText: 'alice chen vp engineering acme',
    lastActivityAt: now - 2 * day,
    createdAt: now - 80 * day,
    updatedAt: now - 2 * day,
  },
  {
    _id: 'ct_2',
    workspaceId: 'ws_1',
    firstName: 'Bob',
    lastName: 'Martinez',
    fullName: 'Bob Martinez',
    email: 'bob.martinez@globex.com',
    phone: '+1 (212) 555-0142',
    title: 'CTO',
    companyId: 'co_2',
    ownerId: 'u_1',
    searchText: 'bob martinez cto globex',
    lastActivityAt: now - 5 * day,
    createdAt: now - 55 * day,
    updatedAt: now - 5 * day,
  },
  {
    _id: 'ct_3',
    workspaceId: 'ws_1',
    firstName: 'Carla',
    lastName: 'Rodriguez',
    fullName: 'Carla Rodriguez',
    email: 'carla.r@initech.com',
    phone: '+1 (646) 555-0177',
    title: 'Head of Product',
    companyId: 'co_3',
    ownerId: 'u_1',
    searchText: 'carla rodriguez head product initech',
    lastActivityAt: now - day,
    createdAt: now - 40 * day,
    updatedAt: now - day,
  },
  {
    _id: 'ct_4',
    workspaceId: 'ws_1',
    firstName: 'David',
    lastName: 'Kim',
    fullName: 'David Kim',
    email: 'd.kim@umbrella.com',
    phone: '+1 (310) 555-0198',
    title: 'Procurement Lead',
    companyId: 'co_4',
    ownerId: 'u_1',
    searchText: 'david kim procurement umbrella',
    lastActivityAt: now - 3 * day,
    createdAt: now - 25 * day,
    updatedAt: now - 3 * day,
  },
  {
    _id: 'ct_5',
    workspaceId: 'ws_1',
    firstName: 'Emma',
    lastName: 'Williams',
    fullName: 'Emma Williams',
    email: 'emma@stark.com',
    phone: '+1 (650) 555-0231',
    title: 'CFO',
    companyId: 'co_5',
    ownerId: 'u_1',
    searchText: 'emma williams cfo stark',
    lastActivityAt: now - 6 * hr,
    createdAt: now - 12 * day,
    updatedAt: now - 6 * hr,
  },
  {
    _id: 'ct_6',
    workspaceId: 'ws_1',
    firstName: 'Frank',
    lastName: 'Liu',
    fullName: 'Frank Liu',
    email: 'frank.liu@acme.com',
    phone: '+1 (415) 555-0144',
    title: 'Engineering Manager',
    companyId: 'co_1',
    ownerId: 'u_1',
    searchText: 'frank liu engineering manager acme',
    lastActivityAt: now - 8 * day,
    createdAt: now - 70 * day,
    updatedAt: now - 8 * day,
  },
  {
    _id: 'ct_7',
    workspaceId: 'ws_1',
    firstName: 'Grace',
    lastName: 'Patel',
    fullName: 'Grace Patel',
    email: 'grace.patel@globex.com',
    phone: '+1 (212) 555-0188',
    title: 'VP Sales',
    companyId: 'co_2',
    ownerId: 'u_1',
    searchText: 'grace patel vp sales globex',
    lastActivityAt: now - 14 * day,
    createdAt: now - 50 * day,
    updatedAt: now - 14 * day,
  },
  {
    _id: 'ct_8',
    workspaceId: 'ws_1',
    firstName: 'Hiroshi',
    lastName: 'Tanaka',
    fullName: 'Hiroshi Tanaka',
    email: 'h.tanaka@initech.com',
    phone: '+1 (646) 555-0212',
    title: 'Director of Operations',
    companyId: 'co_3',
    ownerId: 'u_1',
    searchText: 'hiroshi tanaka director operations initech',
    lastActivityAt: now - 21 * day,
    createdAt: now - 35 * day,
    updatedAt: now - 21 * day,
  },
];

export const stages: Stage[] = [
  {
    _id: 'st_1',
    workspaceId: 'ws_1',
    pipelineId: 'pl_1',
    name: 'Lead',
    color: '#9aa1b1',
    order: 0,
    probability: 0.1,
    type: 'open',
  },
  {
    _id: 'st_2',
    workspaceId: 'ws_1',
    pipelineId: 'pl_1',
    name: 'Qualified',
    color: '#2563eb',
    order: 1,
    probability: 0.25,
    type: 'open',
  },
  {
    _id: 'st_3',
    workspaceId: 'ws_1',
    pipelineId: 'pl_1',
    name: 'Proposal',
    color: '#d97706',
    order: 2,
    probability: 0.5,
    type: 'open',
  },
  {
    _id: 'st_4',
    workspaceId: 'ws_1',
    pipelineId: 'pl_1',
    name: 'Negotiation',
    color: '#7c5cff',
    order: 3,
    probability: 0.75,
    type: 'open',
  },
  {
    _id: 'st_5',
    workspaceId: 'ws_1',
    pipelineId: 'pl_1',
    name: 'Closed Won',
    color: '#16a34a',
    order: 4,
    probability: 1,
    type: 'won',
  },
  {
    _id: 'st_6',
    workspaceId: 'ws_1',
    pipelineId: 'pl_1',
    name: 'Closed Lost',
    color: '#dc2626',
    order: 5,
    probability: 0,
    type: 'lost',
  },
];

export const pipeline: Pipeline = {
  _id: 'pl_1',
  workspaceId: 'ws_1',
  name: 'Sales Pipeline',
  objectType: 'deal',
  stageIds: stages.map((s) => s._id),
  isDefault: true,
};

export const deals: Deal[] = [
  {
    _id: 'dl_1',
    workspaceId: 'ws_1',
    name: 'Acme — Enterprise Platform License',
    pipelineId: 'pl_1',
    stageId: 'st_3',
    amount: 85000_00,
    currency: 'USD',
    probability: 0.5,
    expectedCloseDate: now + 30 * day,
    ownerId: 'u_1',
    companyId: 'co_1',
    primaryContactId: 'ct_1',
    contactIds: ['ct_1'],
    tags: ['enterprise'],
    searchText: 'acme enterprise platform license',
    stageEnteredAt: now - 20 * day,
    createdAt: now - 20 * day,
    updatedAt: now - 2 * day,
  },
  {
    _id: 'dl_2',
    workspaceId: 'ws_1',
    name: 'Globex — 500-seat renewal',
    pipelineId: 'pl_1',
    stageId: 'st_4',
    amount: 124000_00,
    currency: 'USD',
    probability: 0.75,
    expectedCloseDate: now + 14 * day,
    ownerId: 'u_1',
    companyId: 'co_2',
    primaryContactId: 'ct_2',
    contactIds: ['ct_2'],
    tags: ['renewal'],
    searchText: 'globex 500 seat renewal',
    stageEnteredAt: now - 45 * day,
    createdAt: now - 45 * day,
    updatedAt: now - 5 * day,
  },
  {
    _id: 'dl_3',
    workspaceId: 'ws_1',
    name: 'Initech — Pilot project',
    pipelineId: 'pl_1',
    stageId: 'st_2',
    amount: 28000_00,
    currency: 'USD',
    probability: 0.25,
    expectedCloseDate: now + 60 * day,
    ownerId: 'u_1',
    companyId: 'co_3',
    primaryContactId: 'ct_3',
    contactIds: ['ct_3'],
    tags: ['pilot'],
    searchText: 'initech pilot project',
    stageEnteredAt: now - 12 * day,
    createdAt: now - 12 * day,
    updatedAt: now - day,
  },
  {
    _id: 'dl_4',
    workspaceId: 'ws_1',
    name: 'Umbrella — Compliance add-on',
    pipelineId: 'pl_1',
    stageId: 'st_1',
    amount: 15000_00,
    currency: 'USD',
    probability: 0.1,
    expectedCloseDate: now + 90 * day,
    ownerId: 'u_1',
    companyId: 'co_4',
    primaryContactId: 'ct_4',
    contactIds: ['ct_4'],
    tags: ['add-on'],
    searchText: 'umbrella compliance addon',
    stageEnteredAt: now - 5 * day,
    createdAt: now - 5 * day,
    updatedAt: now - 3 * day,
  },
  {
    _id: 'dl_5',
    workspaceId: 'ws_1',
    name: 'Stark — Multi-year platform deal',
    pipelineId: 'pl_1',
    stageId: 'st_5',
    amount: 450000_00,
    currency: 'USD',
    probability: 1,
    expectedCloseDate: now - 7 * day,
    actualCloseDate: now - 7 * day,
    ownerId: 'u_1',
    companyId: 'co_5',
    primaryContactId: 'ct_5',
    contactIds: ['ct_5'],
    tags: ['enterprise', 'multi-year'],
    searchText: 'stark multi year platform deal',
    stageEnteredAt: now - 90 * day,
    createdAt: now - 90 * day,
    updatedAt: now - 7 * day,
  },
  {
    _id: 'dl_6',
    workspaceId: 'ws_1',
    name: 'Acme — Training services',
    pipelineId: 'pl_1',
    stageId: 'st_3',
    amount: 12000_00,
    currency: 'USD',
    probability: 0.5,
    expectedCloseDate: now + 21 * day,
    ownerId: 'u_1',
    companyId: 'co_1',
    primaryContactId: 'ct_6',
    contactIds: ['ct_6'],
    tags: ['services'],
    searchText: 'acme training services',
    stageEnteredAt: now - 18 * day,
    createdAt: now - 18 * day,
    updatedAt: now - 8 * day,
  },
  {
    _id: 'dl_7',
    workspaceId: 'ws_1',
    name: 'Globex — Analytics module',
    pipelineId: 'pl_1',
    stageId: 'st_4',
    amount: 38000_00,
    currency: 'USD',
    probability: 0.75,
    expectedCloseDate: now + 10 * day,
    ownerId: 'u_1',
    companyId: 'co_2',
    primaryContactId: 'ct_7',
    contactIds: ['ct_7'],
    tags: ['add-on'],
    searchText: 'globex analytics module',
    stageEnteredAt: now - 30 * day,
    createdAt: now - 30 * day,
    updatedAt: now - 4 * day,
  },
  {
    _id: 'dl_8',
    workspaceId: 'ws_1',
    name: 'Initech — Migration services',
    pipelineId: 'pl_1',
    stageId: 'st_6',
    amount: 65000_00,
    currency: 'USD',
    probability: 0,
    ownerId: 'u_1',
    companyId: 'co_3',
    primaryContactId: 'ct_8',
    contactIds: ['ct_8'],
    tags: ['services'],
    searchText: 'initech migration services',
    stageEnteredAt: now - 60 * day,
    createdAt: now - 60 * day,
    updatedAt: now - 14 * day,
  },
];

export const tasks: Task[] = [
  {
    _id: 't_1',
    workspaceId: 'ws_1',
    title: 'Follow up with Alice on pricing',
    status: 'todo',
    priority: 'high',
    assigneeId: 'u_1',
    dueDate: now + day,
    parentType: 'contact',
    parentId: 'ct_1',
    tags: [],
    createdAt: now - 2 * day,
    updatedAt: now - 2 * day,
  },
  {
    _id: 't_2',
    workspaceId: 'ws_1',
    title: 'Prepare proposal for Globex renewal',
    status: 'in_progress',
    priority: 'urgent',
    assigneeId: 'u_1',
    dueDate: now + 2 * day,
    parentType: 'deal',
    parentId: 'dl_2',
    tags: [],
    createdAt: now - 3 * day,
    updatedAt: now - day,
  },
  {
    _id: 't_3',
    workspaceId: 'ws_1',
    title: 'Send contract to David Kim',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'u_1',
    dueDate: now + 3 * day,
    parentType: 'deal',
    parentId: 'dl_4',
    tags: [],
    createdAt: now - day,
    updatedAt: now - day,
  },
  {
    _id: 't_4',
    workspaceId: 'ws_1',
    title: 'Schedule demo with Initech',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'u_1',
    dueDate: now + 5 * day,
    parentType: 'company',
    parentId: 'co_3',
    tags: [],
    createdAt: now - day,
    updatedAt: now - day,
  },
  {
    _id: 't_5',
    workspaceId: 'ws_1',
    title: 'Update contact info for Emma',
    status: 'done',
    priority: 'low',
    assigneeId: 'u_1',
    dueDate: now - day,
    completedAt: now - 5 * hr,
    parentType: 'contact',
    parentId: 'ct_5',
    tags: [],
    createdAt: now - 4 * day,
    updatedAt: now - 5 * hr,
  },
  {
    _id: 't_6',
    workspaceId: 'ws_1',
    title: 'Review Q4 forecast with team',
    status: 'todo',
    priority: 'high',
    assigneeId: 'u_1',
    dueDate: now + 7 * day,
    tags: [],
    createdAt: now - 3 * day,
    updatedAt: now - 3 * day,
  },
  {
    _id: 't_7',
    workspaceId: 'ws_1',
    title: 'Call back Frank re: training',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'u_1',
    dueDate: now + day,
    parentType: 'contact',
    parentId: 'ct_6',
    tags: [],
    createdAt: now - 2 * day,
    updatedAt: now - 2 * day,
  },
  {
    _id: 't_8',
    workspaceId: 'ws_1',
    title: 'Negotiate terms with Stark',
    status: 'in_progress',
    priority: 'urgent',
    assigneeId: 'u_1',
    dueDate: now + 4 * day,
    parentType: 'deal',
    parentId: 'dl_5',
    tags: [],
    createdAt: now - 5 * day,
    updatedAt: now - 6 * hr,
  },
];

export const activities: Activity[] = [
  {
    _id: 'a_1',
    workspaceId: 'ws_1',
    type: 'email',
    parentType: 'contact',
    parentId: 'ct_1',
    userId: 'u_1',
    subject: 'Re: Q4 platform proposal',
    body: 'Following up on pricing and timeline.',
    occurredAt: now - 2 * hr,
    direction: 'outbound',
    toAddresses: ['alice.chen@acme.com'],
    createdAt: now - 2 * hr,
  },
  {
    _id: 'a_2',
    workspaceId: 'ws_1',
    type: 'call',
    parentType: 'contact',
    parentId: 'ct_2',
    userId: 'u_1',
    subject: 'Discovery call',
    body: '24 min. Discussed use cases, team size, integration needs.',
    occurredAt: now - 5 * hr,
    durationSeconds: 1440,
    direction: 'outbound',
    createdAt: now - 5 * hr,
  },
  {
    _id: 'a_3',
    workspaceId: 'ws_1',
    type: 'meeting',
    parentType: 'deal',
    parentId: 'dl_3',
    userId: 'u_1',
    subject: 'Product demo',
    body: '45 min. Showed analytics module and API.',
    occurredAt: now - day,
    durationSeconds: 2700,
    createdAt: now - day,
  },
  {
    _id: 'a_4',
    workspaceId: 'ws_1',
    type: 'note',
    parentType: 'contact',
    parentId: 'ct_4',
    userId: 'u_1',
    body: 'Interested in enterprise tier. Needs SSO + audit logs for compliance.',
    occurredAt: now - 2 * day,
    createdAt: now - 2 * day,
  },
  {
    _id: 'a_5',
    workspaceId: 'ws_1',
    type: 'stage_change',
    parentType: 'deal',
    parentId: 'dl_2',
    userId: 'u_1',
    subject: 'Moved to Negotiation',
    body: 'Globex — 500-seat renewal moved from Proposal to Negotiation.',
    occurredAt: now - 3 * day,
    createdAt: now - 3 * day,
  },
  {
    _id: 'a_6',
    workspaceId: 'ws_1',
    type: 'email',
    parentType: 'contact',
    parentId: 'ct_5',
    userId: 'u_1',
    subject: 'Enterprise pricing request',
    body: 'Thanks for the call. Can you send over the enterprise pricing?',
    occurredAt: now - 4 * day,
    direction: 'inbound',
    fromAddress: 'emma@stark.com',
    createdAt: now - 4 * day,
  },
  {
    _id: 'a_7',
    workspaceId: 'ws_1',
    type: 'task',
    parentType: 'contact',
    parentId: 'ct_6',
    userId: 'u_1',
    subject: 'Task completed',
    body: 'Send contract to Frank Liu — marked done.',
    occurredAt: now - 5 * day,
    createdAt: now - 5 * day,
  },
  {
    _id: 'a_8',
    workspaceId: 'ws_1',
    type: 'call',
    parentType: 'contact',
    parentId: 'ct_7',
    userId: 'u_1',
    subject: 'Check-in call',
    body: '15 min. VP Sales is interested in a pilot.',
    occurredAt: now - 6 * day,
    durationSeconds: 900,
    direction: 'outbound',
    createdAt: now - 6 * day,
  },
];

export const notes: Note[] = [
  {
    _id: 'n_1',
    workspaceId: 'ws_1',
    parentType: 'contact',
    parentId: 'ct_1',
    body: 'Decision maker for platform evaluation. Budget approved for Q4.',
    userId: 'u_1',
    pinned: true,
    createdAt: now - 10 * day,
    updatedAt: now - 10 * day,
  },
  {
    _id: 'n_2',
    workspaceId: 'ws_1',
    parentType: 'deal',
    parentId: 'dl_2',
    body: 'Champion is Bob. Economic buyer is Grace. Need both approvals.',
    userId: 'u_1',
    pinned: false,
    createdAt: now - 7 * day,
    updatedAt: now - 7 * day,
  },
  {
    _id: 'n_3',
    workspaceId: 'ws_1',
    parentType: 'contact',
    parentId: 'ct_5',
    body: 'CFO — very numbers-driven. ROI calc is critical for close.',
    userId: 'u_1',
    pinned: true,
    createdAt: now - 5 * day,
    updatedAt: now - 5 * day,
  },
];

export const tags: Tag[] = [
  { _id: 'tg_1', workspaceId: 'ws_1', name: 'enterprise', color: '#7c5cff' },
  {
    _id: 'tg_2',
    workspaceId: 'ws_1',
    name: 'decision-maker',
    color: '#16a34a',
  },
  { _id: 'tg_3', workspaceId: 'ws_1', name: 'champion', color: '#2563eb' },
  { _id: 'tg_4', workspaceId: 'ws_1', name: 'renewal', color: '#d97706' },
  { _id: 'tg_5', workspaceId: 'ws_1', name: 'pilot', color: '#0bbfc2' },
];

export const views: View[] = [
  {
    _id: 'v_1',
    workspaceId: 'ws_1',
    name: 'All contacts',
    objectType: 'contact',
    filter: [],
    sort: [{ field: 'lastName', direction: 'asc' }],
    columns: [
      { field: 'name', hidden: false },
      { field: 'title', hidden: false },
      { field: 'company', hidden: false },
      { field: 'email', hidden: false },
    ],
    isShared: false,
  },
  {
    _id: 'v_2',
    workspaceId: 'ws_1',
    name: 'My contacts',
    objectType: 'contact',
    filter: [],
    sort: [{ field: 'lastActivityAt', direction: 'desc' }],
    columns: [],
    isShared: false,
  },
  {
    _id: 'v_3',
    workspaceId: 'ws_1',
    name: 'Open deals',
    objectType: 'deal',
    filter: [],
    sort: [{ field: 'amount', direction: 'desc' }],
    columns: [],
    isShared: true,
  },
];

export const webhooks: Webhook[] = [
  {
    _id: 'wh_1',
    workspaceId: 'ws_1',
    url: 'https://api.example.com/webhooks/kinetic',
    events: ['contact.created', 'deal.stage_changed'],
    encryptedSecret: 'wh_live_abc...',
    secretPrefix: 'wh_live_abc',
    isActive: true,
    createdAt: now - 20 * day,
  },
];

export const apiKeys: ApiKey[] = [
  {
    _id: 'ak_1',
    workspaceId: 'ws_1',
    name: 'Production API',
    hashedKey: '...',
    prefix: 'kc_live_xk8w',
    lastUsedAt: now - 2 * hr,
    createdAt: now - 30 * day,
  },
];

export const integrations: Integration[] = [
  {
    _id: 'in_1',
    workspaceId: 'ws_1',
    type: 'slack',
    connectedById: 'u_1',
    config: { channel: '#sales' },
    status: 'active',
    lastSyncAt: now - hr,
  },
  {
    _id: 'in_2',
    workspaceId: 'ws_1',
    type: 'google',
    connectedById: 'u_1',
    config: {},
    status: 'active',
    lastSyncAt: now - 2 * hr,
  },
];

export const notifications: Notification[] = [
  {
    _id: 'nf_1',
    workspaceId: 'ws_1',
    userId: 'u_1',
    type: 'deal.stage_changed',
    title: 'Deal moved to Negotiation',
    body: 'Globex — 500-seat renewal',
    link: '/deals/dl_2',
    readAt: undefined,
    createdAt: now - 3 * day,
  },
  {
    _id: 'nf_2',
    workspaceId: 'ws_1',
    userId: 'u_1',
    type: 'task.assigned',
    title: 'New task assigned',
    body: 'Follow up with Alice on pricing',
    link: '/tasks',
    readAt: now - day,
    createdAt: now - 2 * day,
  },
  {
    _id: 'nf_3',
    workspaceId: 'ws_1',
    userId: 'u_1',
    type: 'email.received',
    title: 'New email from Emma Williams',
    body: 'Enterprise pricing request',
    link: '/contacts/ct_5',
    readAt: undefined,
    createdAt: now - 4 * day,
  },
];

// ============================================================================
// Lookup helpers
// ============================================================================

export function getCompany(id: string): Company | undefined {
  return companies.find((c) => c._id === id);
}
export function getContact(id: string): Contact | undefined {
  return contacts.find((c) => c._id === id);
}
export function getDeal(id: string): Deal | undefined {
  return deals.find((d) => d._id === id);
}
export function getStage(id: string): Stage | undefined {
  return stages.find((s) => s._id === id);
}
export function getTask(id: string): Task | undefined {
  return tasks.find((t) => t._id === id);
}
export function getActivities(
  parentType: string,
  parentId: string,
): Activity[] {
  return activities
    .filter((a) => a.parentType === parentType && a.parentId === parentId)
    .sort((a, b) => b.occurredAt - a.occurredAt);
}
export function getNotes(parentType: string, parentId: string): Note[] {
  return notes
    .filter((n) => n.parentType === parentType && n.parentId === parentId)
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt,
    );
}
export function getTasks(parentType?: string, parentId?: string): Task[] {
  return tasks.filter(
    (t) =>
      !parentType || (t.parentType === parentType && t.parentId === parentId),
  );
}
export function getDealsForContact(contactId: string): Deal[] {
  return deals.filter(
    (d) => d.primaryContactId === contactId || d.contactIds.includes(contactId),
  );
}
export function getDealsForCompany(companyId: string): Deal[] {
  return deals.filter((d) => d.companyId === companyId);
}
export function getContactsForCompany(companyId: string): Contact[] {
  return contacts.filter((c) => c.companyId === companyId);
}
export function getTags(parentType: string, parentId: string): Tag[] {
  // Mock — in production this would query a taggings join table
  if (parentType === 'contact' && parentId === 'ct_1')
    return [tags[0] ?? tags[0], tags[1] ?? tags[1]].filter(Boolean) as Tag[];
  if (parentType === 'contact' && parentId === 'ct_5')
    return [tags[0] ?? tags[0], tags[2] ?? tags[2]].filter(Boolean) as Tag[];
  return [];
}

// ============================================================================
// Formatting helpers
// ============================================================================

export function formatCurrency(minorUnits: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(minorUnits / 100);
}

export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  if (diff < 60_000) return 'just now';
  if (diff < hr) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 2 * hr) return '1h ago';
  if (diff < day) return `${Math.floor(diff / hr)}h ago`;
  if (diff < 2 * day) return 'yesterday';
  if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`;
  if (diff < 14 * day) return '1w ago';
  if (diff < 30 * day) return `${Math.floor(diff / day / 7)}w ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function formatDueDate(ts?: number): string {
  if (!ts) return '';
  const diff = ts - Date.now();
  if (diff < 0) return `${Math.ceil(-diff / day)}d overdue`;
  if (diff < day) return 'today';
  if (diff < 2 * day) return 'tomorrow';
  return `in ${Math.ceil(diff / day)}d`;
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}
