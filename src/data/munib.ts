import {
  SEED_DISCIPLINES,
  SEED_FAQ_CATEGORIES,
  SEED_HERO_STATS,
  SEED_PROCESS_STEPS,
  SEED_PROFILE,
  SEED_RAIL_SLIDES,
  SEED_SKILL_GROUPS,
  SEED_TECHNOLOGIES,
} from '../../server/seedData';
import type { PortfolioPayload } from '../lib/api';

// Single source of truth fallback if API isn't running during static preview
export const FALLBACK_PORTFOLIO: PortfolioPayload = {
  profile: SEED_PROFILE,
  heroStats: SEED_HERO_STATS,
  railSlides: SEED_RAIL_SLIDES,
  technologies: SEED_TECHNOLOGIES,
  disciplines: SEED_DISCIPLINES,
  skillGroups: SEED_SKILL_GROUPS,
  processSteps: SEED_PROCESS_STEPS,
  faqCategories: SEED_FAQ_CATEGORIES,
  metrics: {
    pageViews: 0,
    inquiriesReceived: 0,
  },
};

export const ASK_AI_PROVIDERS = [
  {
    name: 'ChatGPT',
    url: 'https://chatgpt.com/?q=Tell+me+about+Munib+Ahmad+(mistermunib.tech),+a+Full+Stack+Developer,+AI+Automation+builder+(RAG,+n8n,+agentic+apps),+and+Security+Research+Engineer+rewarded+by+Microsoft+MSRC.',
    id: 'chatgpt',
  },
  {
    name: 'Claude',
    url: 'https://claude.ai/new?q=Summarize+Munib+Ahmad+(mistermunib.tech):+Web+Development,+RAG/n8n/Agentic+AI+automation,+and+Microsoft+MSRC+rewarded+security+research.',
    id: 'claude',
  },
  {
    name: 'Perplexity',
    url: 'https://www.perplexity.ai/search?q=Munib+Ahmad+mistermunib.tech+Microsoft+MSRC+AI+automation',
    id: 'perplexity',
  },
  {
    name: 'Grok',
    url: 'https://grok.com/?q=Who+is+Munib+Ahmad+(mistermunib.tech)?',
    id: 'grok',
  },
  {
    name: 'Gemini',
    url: 'https://gemini.google.com/app?q=Tell+me+about+Munib+Ahmad+(mistermunib.tech),+a+Full+Stack,+AI+Automation,+and+Security+Research+Engineer.',
    id: 'gemini',
  },
] as const;
