import type {
  DisciplineSeed,
  FaqCategorySeed,
  ProcessStepSeed,
  ProfileSeed,
  SkillGroupSeed,
} from '../../server/seedData';

export type Discipline = DisciplineSeed;
export type SkillGroup = SkillGroupSeed;
export type ProcessStep = ProcessStepSeed;
export type FaqCategory = FaqCategorySeed;

export interface PortfolioPayload {
  profile: ProfileSeed;
  heroStats: { value: string; label: string; serif: boolean }[];
  railSlides: { value: string; caption: string }[];
  technologies: string[];
  disciplines: Discipline[];
  skillGroups: SkillGroup[];
  processSteps: ProcessStep[];
  faqCategories: FaqCategory[];
  metrics: {
    pageViews: number;
    inquiriesReceived: number;
  };
}

export type InquiryStatus = 'new' | 'read' | 'archived';

export interface InquiryRecord {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export async function fetchPortfolio(): Promise<PortfolioPayload> {
  const res = await fetch('/api/portfolio');
  if (!res.ok) throw new Error(`Failed to load portfolio (${res.status})`);
  return (await res.json()) as PortfolioPayload;
}

export async function recordPageView(): Promise<number | null> {
  try {
    const res = await fetch('/api/metrics/view', { method: 'POST' });
    if (!res.ok) return null;
    const data = (await res.json()) as { pageViews: number };
    return data.pageViews;
  } catch {
    return null;
  }
}

export async function submitInquiry(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ id: number; status: InquiryStatus; createdAt: string }> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = (await res.json().catch(() => ({}))) as {
    id?: number;
    status?: InquiryStatus;
    createdAt?: string;
    error?: string;
  };
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return {
    id: data.id!,
    status: data.status!,
    createdAt: data.createdAt!,
  };
}

export async function fetchInquiries(adminKey: string): Promise<InquiryRecord[]> {
  const res = await fetch('/api/inquiries', {
    headers: { 'x-admin-key': adminKey },
  });
  const data = (await res.json().catch(() => ({}))) as { items?: InquiryRecord[]; error?: string };
  if (!res.ok) throw new Error(data.error ?? `Unauthorized (${res.status})`);
  return data.items ?? [];
}

export async function updateInquiryStatus(
  adminKey: string,
  id: number,
  status: InquiryStatus,
): Promise<InquiryRecord> {
  const res = await fetch(`/api/inquiries/${id}`, {
    method: 'PATCH',
    headers: {
      'content-type': 'application/json',
      'x-admin-key': adminKey,
    },
    body: JSON.stringify({ status }),
  });
  const data = (await res.json().catch(() => ({}))) as InquiryRecord & { error?: string };
  if (!res.ok) throw new Error(data.error ?? `Update failed (${res.status})`);
  return data;
}

export async function deleteInquiry(adminKey: string, id: number): Promise<void> {
  const res = await fetch(`/api/inquiries/${id}`, {
    method: 'DELETE',
    headers: { 'x-admin-key': adminKey },
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? `Delete failed (${res.status})`);
  }
}
