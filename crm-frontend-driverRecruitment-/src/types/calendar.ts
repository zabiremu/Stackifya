// Type definitions for Calendar Management System
// These types support categories, organizers, notifications, and enhanced event properties

export interface EventCategory {
  id: string;
  name: string;
  color: string; // Maps to calendarsEvents values: 'danger', 'success', 'primary', 'warning'
  description?: string;
  createdAt: Date;
}

export interface Organizer {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  type?: 'candidate' | 'client' | 'other'; // Track organizer type
  phone?: string;
  notes?: string;
}


export interface EventNotification {
  id: string;
  eventId: string;
  title: string;
  message: string;
  type: 'reminder' | 'update' | 'invitation';
  time: Date;
  isRead: boolean;
}

export interface Participant {
  id?: string;
  name: string;
  email?: string;
}

export interface CalendarEventExtended {
  id: string;
  title: string;
  start: string;
  end?: string;
  allDay?: boolean;
  description?: string;
  notes?: string;
  location?: string;
  categoryId: string; // Links to EventCategory
  organizers: Organizer[];
  participants?: Participant[] | string;
  attendees?: string[]; // Email addresses
  reminders?: {
    type: 'email' | 'popup';
    minutesBefore: number;
  }[];
  status: 'scheduled' | 'completed' | 'cancelled';
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TabType = 'dashboard' | 'calendar' | 'categories';

export interface DashboardStats {
  totalEvents: number;
  upcomingEvents: number;
  todayEvents: number;
  totalCategories: number;
}

