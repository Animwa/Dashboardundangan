export type GuestStatus = 'PENDING' | 'WA_OPENED' | 'SENT_CONFIRMED' | 'FAILED';

export type ProjectStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export type UrlMode = 'PARAM' | 'TOKEN' | 'HYBRID' | 'LEGACY_SHEET';

export type MainView = 'dashboard' | 'projects' | 'activity' | 'settings';

export type ProjectTab =
  | 'overview'
  | 'all_guests'
  | 'unsent'
  | 'sent'
  | 'templates'
  | 'logs'
  | 'settings';

export interface Project {
  project_id: string;
  project_name: string;
  client_name: string;
  client_phone: string;
  event_type: string;
  event_date: string; // YYYY-MM-DD
  status: ProjectStatus;
  base_url: string;
  url_param: string; // e.g. "to" or "token"
  url_mode: UrlMode;
  target_sheet_url?: string;
  target_sheet_tab?: string;
  wa_template: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Guest {
  guest_id: string;
  project_id: string;
  name: string;
  phone: string;
  phone_normalized: string;
  group_label: string;
  token: string;
  personal_url: string;
  status: GuestStatus;
  admin_note: string;
  wa_open_count: number;
  last_wa_opened_at: string;
  sent_confirmed_at: string;
  created_at: string;
  updated_at: string;
}

export interface MessageTemplate {
  template_id: string;
  project_id: string; // "" for global reusable template
  title: string;
  base_url: string;
  url_param: string;
  url_mode: UrlMode;
  wa_body: string;
  updated_at: string;
}

export interface SendLog {
  log_id: string;
  project_id: string;
  guest_id: string;
  guest_name: string;
  action:
    | 'WA_OPENED'
    | 'SENT_CONFIRMED'
    | 'MARKED_FAILED'
    | 'RESET_PENDING'
    | 'GUEST_CREATED'
    | 'GUEST_UPDATED'
    | 'GUEST_IMPORTED'
    | 'PROJECT_CREATED'
    | 'PROJECT_UPDATED'
    | 'PROJECT_DUPLICATED'
    | 'SETTINGS_UPDATED';
  channel: 'WHATSAPP' | 'MANUAL' | 'SYSTEM';
  note: string;
  actor: string;
  created_at: string;
}

export interface AppSettings {
  business_name: string;
  default_url_param: string;
  default_wa_template: string;
  batch_delay_seconds: string;
  session_ttl_hours: string;
  max_login_attempts: string;
}

export interface ProjectStats {
  total: number;
  confirmed: number;
  unsent: number; // total - confirmed
  waOpened: number;
  pending: number;
  failed: number;
  progress: number; // confirmed / total * 100
}

export interface GlobalStats {
  totalProjects: number;
  totalCustomers: number;
  totalGuests: number;
  totalConfirmed: number;
  totalUnsent: number;
  totalWaOpened: number;
  totalPending: number;
  totalFailed: number;
  progress: number;
}

export interface BootstrapData {
  projects: Project[];
  guests: Guest[];
  templates: MessageTemplate[];
  logs: SendLog[];
  settings: AppSettings;
  adminEmail?: string;
}

export interface AuthState {
  mode: 'checking' | 'needs_setup' | 'login' | 'authenticated';
  adminName: string;
  sessionToken: string; // Stored strictly in React memory
  expiresAt: string;
  isDemo: boolean;
  apiUrl: string;
}
