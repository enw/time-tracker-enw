import dashboard from '../data/dashboard.json';
import timeEntries from '../data/time-entries.json';
import autoSuggestions from '../data/auto-suggestions.json';
import calendarEvents from '../data/calendar-events.json';
import pricingPlans from '../data/pricing-plans.json';

export interface DashboardData {
  dateRange: string;
  trackedHours: number;
  goalHours: number;
  autoContextCaptured: number;
  streakDays: number;
  activeTimer?: {
    project: string;
    start: string;
  } | null;
  focusBreakdown: Array<{ label: string; hours: number }>;
}

export interface TimeEntry {
  id: string;
  source: 'manual' | 'calendar' | 'auto';
  label: string;
  start: string;
  end: string | null;
  project: string | null;
  notes?: string;
  color?: string;
}

export interface AutoSuggestion {
  id: string;
  label: string;
  confidence: number;
  durationMinutes: number;
  source: 'app' | 'calendar';
  app?: string;
  start: string;
  projectSuggestion?: string;
  status: 'pending' | 'applied' | 'dismissed';
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  calendar: string;
  matchedTimeEntryId?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  priceMonthly: number | null;
  billingCycle: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

export async function loadDashboard(): Promise<DashboardData> {
  return dashboard;
}

export async function loadTimeEntries(): Promise<TimeEntry[]> {
  return timeEntries;
}

export async function loadAutoSuggestions(): Promise<AutoSuggestion[]> {
  return autoSuggestions;
}

export async function loadCalendarEvents(): Promise<CalendarEvent[]> {
  return calendarEvents;
}

export async function loadPricingPlans(): Promise<PricingPlan[]> {
  return pricingPlans;
}


