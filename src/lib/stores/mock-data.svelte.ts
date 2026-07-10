/**
 * Mock data store — in-memory sample CRM data.
 *
 * This is a temporary stand-in for Convex reactive queries. When Convex is
 * wired up (subsequent PR), these get replaced with `useQuery(api.contacts.list)`.
 * The shape matches the Convex schema in convex/schema.ts.
 *
 * Source: research/08-data-model.md, research/11-convex-architecture.md
 */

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
  avatarUrl?: string;
  lastActivityAt?: number;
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
  ownerId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Deal {
  _id: string;
  workspaceId: string;
  name: string;
  pipelineId: string;
  stageId: string;
  amount: number; // minor units (cents)
  currency: string;
  probability: number;
  expectedCloseDate?: number;
  ownerId: string;
  companyId?: string;
  primaryContactId?: string;
  createdAt: number;
  updatedAt: number;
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

const now = Date.now();
const dayMs = 86_400_000;

export const companies: Company[] = [
  {
    _id: 'co_1',
    workspaceId: 'ws_1',
    name: 'Acme Corp',
    domain: 'acme.com',
    website: 'https://acme.com',
    industry: 'Manufacturing',
    size: '201-500',
    ownerId: 'u_1',
    createdAt: now - 90 * dayMs,
    updatedAt: now - 2 * dayMs,
  },
  {
    _id: 'co_2',
    workspaceId: 'ws_1',
    name: 'Globex Inc',
    domain: 'globex.com',
    website: 'https://globex.com',
    industry: 'Technology',
    size: '501-1000',
    ownerId: 'u_1',
    createdAt: now - 60 * dayMs,
    updatedAt: now - 5 * dayMs,
  },
  {
    _id: 'co_3',
    workspaceId: 'ws_1',
    name: 'Initech',
    domain: 'initech.com',
    website: 'https://initech.com',
    industry: 'Software',
    size: '51-200',
    ownerId: 'u_1',
    createdAt: now - 45 * dayMs,
    updatedAt: now - dayMs,
  },
  {
    _id: 'co_4',
    workspaceId: 'ws_1',
    name: 'Umbrella LLC',
    domain: 'umbrella.com',
    website: 'https://umbrella.com',
    industry: 'Pharmaceuticals',
    size: '1001-5000',
    ownerId: 'u_1',
    createdAt: now - 30 * dayMs,
    updatedAt: now - 3 * dayMs,
  },
  {
    _id: 'co_5',
    workspaceId: 'ws_1',
    name: 'Stark Industries',
    domain: 'stark.com',
    website: 'https://stark.com',
    industry: 'Defense',
    size: '5000+',
    ownerId: 'u_1',
    createdAt: now - 15 * dayMs,
    updatedAt: now - 6 * 3600_000,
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
    lastActivityAt: now - 2 * dayMs,
    createdAt: now - 80 * dayMs,
    updatedAt: now - 2 * dayMs,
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
    lastActivityAt: now - 5 * dayMs,
    createdAt: now - 55 * dayMs,
    updatedAt: now - 5 * dayMs,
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
    lastActivityAt: now - dayMs,
    createdAt: now - 40 * dayMs,
    updatedAt: now - dayMs,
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
    lastActivityAt: now - 3 * dayMs,
    createdAt: now - 25 * dayMs,
    updatedAt: now - 3 * dayMs,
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
    lastActivityAt: now - 6 * 3600_000,
    createdAt: now - 12 * dayMs,
    updatedAt: now - 6 * 3600_000,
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
    lastActivityAt: now - 8 * dayMs,
    createdAt: now - 70 * dayMs,
    updatedAt: now - 8 * dayMs,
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
    lastActivityAt: now - 14 * dayMs,
    createdAt: now - 50 * dayMs,
    updatedAt: now - 14 * dayMs,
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
    lastActivityAt: now - 21 * dayMs,
    createdAt: now - 35 * dayMs,
    updatedAt: now - 21 * dayMs,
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
    color: '#4a90e2',
    order: 1,
    probability: 0.25,
    type: 'open',
  },
  {
    _id: 'st_3',
    workspaceId: 'ws_1',
    pipelineId: 'pl_1',
    name: 'Proposal',
    color: '#f0a93b',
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
    color: '#3da655',
    order: 4,
    probability: 1,
    type: 'won',
  },
  {
    _id: 'st_6',
    workspaceId: 'ws_1',
    pipelineId: 'pl_1',
    name: 'Closed Lost',
    color: '#c53030',
    order: 5,
    probability: 0,
    type: 'lost',
  },
];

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
    expectedCloseDate: now + 30 * dayMs,
    ownerId: 'u_1',
    companyId: 'co_1',
    primaryContactId: 'ct_1',
    createdAt: now - 20 * dayMs,
    updatedAt: now - 2 * dayMs,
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
    expectedCloseDate: now + 14 * dayMs,
    ownerId: 'u_1',
    companyId: 'co_2',
    primaryContactId: 'ct_2',
    createdAt: now - 45 * dayMs,
    updatedAt: now - 5 * dayMs,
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
    expectedCloseDate: now + 60 * dayMs,
    ownerId: 'u_1',
    companyId: 'co_3',
    primaryContactId: 'ct_3',
    createdAt: now - 12 * dayMs,
    updatedAt: now - dayMs,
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
    expectedCloseDate: now + 90 * dayMs,
    ownerId: 'u_1',
    companyId: 'co_4',
    primaryContactId: 'ct_4',
    createdAt: now - 5 * dayMs,
    updatedAt: now - 3 * dayMs,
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
    expectedCloseDate: now - 7 * dayMs,
    ownerId: 'u_1',
    companyId: 'co_5',
    primaryContactId: 'ct_5',
    createdAt: now - 90 * dayMs,
    updatedAt: now - 7 * dayMs,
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
    expectedCloseDate: now + 21 * dayMs,
    ownerId: 'u_1',
    companyId: 'co_1',
    primaryContactId: 'ct_6',
    createdAt: now - 18 * dayMs,
    updatedAt: now - 8 * dayMs,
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
    expectedCloseDate: now + 10 * dayMs,
    ownerId: 'u_1',
    companyId: 'co_2',
    primaryContactId: 'ct_7',
    createdAt: now - 30 * dayMs,
    updatedAt: now - 4 * dayMs,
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
    createdAt: now - 60 * dayMs,
    updatedAt: now - 14 * dayMs,
  },
];

// Helper lookups

/**
 * Find a company by its ID in the mock dataset.
 * @param id - The company's `_id` field (e.g. `"co_1"`).
 * @returns The matching `Company`, or `undefined` if not found.
 */
export function getCompany(id: string): Company | undefined {
  return companies.find((c) => c._id === id);
}

/**
 * Find a contact by its ID in the mock dataset.
 * @param id - The contact's `_id` field (e.g. `"ct_1"`).
 * @returns The matching `Contact`, or `undefined` if not found.
 */
export function getContact(id: string): Contact | undefined {
  return contacts.find((c) => c._id === id);
}

/**
 * Find a deal by its ID in the mock dataset.
 * @param id - The deal's `_id` field (e.g. `"dl_1"`).
 * @returns The matching `Deal`, or `undefined` if not found.
 */
export function getDeal(id: string): Deal | undefined {
  return deals.find((d) => d._id === id);
}

/**
 * Find a pipeline stage by its ID in the mock dataset.
 * @param id - The stage's `_id` field (e.g. `"st_1"`).
 * @returns The matching `Stage`, or `undefined` if not found.
 */
export function getStage(id: string): Stage | undefined {
  return stages.find((s) => s._id === id);
}

/**
 * Format an amount stored as integer minor units (cents) as a currency
 * string. Uses `Intl.NumberFormat` for locale-aware formatting.
 *
 * @param minorUnits - The amount in cents (e.g. `85000_00` → $85,000).
 * @param currency - ISO 4217 currency code. Defaults to `"USD"`.
 * @returns Formatted string like `"$85,000"` (no decimals).
 */
export function formatCurrency(minorUnits: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(minorUnits / 100);
}

/**
 * Format a timestamp as a human-readable relative time string
 * (e.g. "just now", "3 days ago", "2 weeks ago").
 *
 * @param timestamp - Epoch milliseconds.
 * @returns A short relative-time string.
 */
export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const dayMs = 86_400_000;
  const hourMs = 3600_000;
  if (diff < hourMs) return 'just now';
  if (diff < 2 * hourMs) return '1 hour ago';
  if (diff < dayMs) return `${Math.floor(diff / hourMs)} hours ago`;
  if (diff < 2 * dayMs) return '1 day ago';
  if (diff < 7 * dayMs) return `${Math.floor(diff / dayMs)} days ago`;
  if (diff < 14 * dayMs) return '1 week ago';
  if (diff < 30 * dayMs) return `${Math.floor(diff / dayMs / 7)} weeks ago`;
  return new Date(timestamp).toLocaleDateString();
}
