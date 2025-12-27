import api from './apiService';
import { CalendarEventExtended, EventCategory, Organizer, Participant } from '../types/calendar';

// ==================== EVENT CATEGORIES ====================

/**
 * Get all event categories
 */
export const getEventCategories = async (): Promise<EventCategory[]> => {
  const response = await api.get('/calendar/categories');
  const categories = response.data || response;
  
  if (!Array.isArray(categories)) {
    console.warn('Unexpected categories response format:', response);
    return [];
  }
  
  return categories.map((cat: any) => ({
    id: cat.id.toString(),
    name: cat.name,
    color: cat.color,
    description: cat.description,
    createdAt: new Date(cat.created_at),
  }));
};

/**
 * Create a new event category
 */
export const createEventCategory = async (
  category: Omit<EventCategory, 'id' | 'createdAt'>
): Promise<EventCategory> => {
  const response = await api.post('/calendar/categories', {
    name: category.name,
    color: category.color,
    description: category.description,
  });
  
  // Handle response.data.data or response.data
  const categoryData = response.data?.data || response.data || response;
  
  return {
    id: categoryData.id.toString(),
    name: categoryData.name,
    color: categoryData.color,
    description: categoryData.description,
    createdAt: new Date(categoryData.created_at),
  };
};

/**
 * Update an event category
 */
export const updateEventCategory = async (
  id: string,
  category: Partial<Omit<EventCategory, 'id' | 'createdAt'>>
): Promise<EventCategory> => {
  const response = await api.put(`/calendar/categories/${id}`, {
    name: category.name,
    color: category.color,
    description: category.description,
  });
  
  // Handle response.data.data or response.data
  const categoryData = response.data?.data || response.data || response;
  
  return {
    id: categoryData.id.toString(),
    name: categoryData.name,
    color: categoryData.color,
    description: categoryData.description,
    createdAt: new Date(categoryData.created_at),
  };
};

/**
 * Delete an event category
 */
export const deleteEventCategory = async (id: string): Promise<void> => {
  await api.delete(`/calendar/categories/${id}`);
};

// ==================== CALENDAR EVENTS ====================

/**
 * Helper function to convert backend event to frontend format
 */
const transformEventFromBackend = (event: any): CalendarEventExtended => {
  return {
    id: event.id.toString(),
    title: event.title,
    description: event.description,
    notes: event.notes,
    start: event.start || event.start_date,
    end: event.end || event.end_date,
    allDay: event.all_day,
    location: event.location,
    categoryId: event.category_id?.toString(),
    organizers: event.organizers_data || [],
    participants:
      typeof event.participants === 'string'
        ? event.participants
        : event.participants?.name || '',
    status: event.status,
    createdBy: event.created_by?.toString(),
    createdAt: new Date(event.created_at),
    updatedAt: new Date(event.updated_at),
  };
};

/**
 * Helper function to convert frontend event to backend format
 */
const transformEventToBackend = (event: Partial<CalendarEventExtended>) => {
  // Split start date/time if it includes 'T'
  const startParts = event.start?.includes('T') 
    ? event.start.split('T') 
    : [event.start, null];
  
  const endParts = event.end?.includes('T') 
    ? event.end.split('T') 
    : [event.end, null];

  return {
    title: event.title,
    description: event.description,
    notes: event.notes,
    start_date: startParts[0],
    end_date: endParts[0],
    start_time: startParts[1],
    end_time: endParts[1],
    all_day: event.allDay || false,
    location: event.location,
    category_id: event.categoryId ? parseInt(event.categoryId) : null,
    status: event.status || 'scheduled',
    organizers: event.organizers?.map((org: Organizer) => {
      // Parse organizer ID (format: "candidate-1" or "client-2")
      if (org.id.includes('-')) {
        const [type, id] = org.id.split('-');
        return { type, id: parseInt(id) };
      }
      return { type: org.type, id: parseInt(org.id) };
    }) || [],
    participants: Array.isArray(event.participants)
      ? event.participants
          .filter(Boolean)
          .map((p: any) => ({ name: String(p.name || '').trim(), email: p.email || undefined }))
      : (typeof event.participants === 'string' ? event.participants : ''),
  };
};

/**
 * Get all calendar events
 */
export const getCalendarEvents = async (params?: {
  status?: string;
  startDate?: string;
  endDate?: string;
  upcoming?: boolean;
  today?: boolean;
}): Promise<CalendarEventExtended[]> => {
  const response = await api.get('/calendar/events', { params });
  const events = response.data || response;
  
  if (!Array.isArray(events)) {
    console.warn('Unexpected events response format:', response);
    return [];
  }
  
  return events.map(transformEventFromBackend);
};

/**
 * Get a single calendar event by ID
 */
export const getCalendarEvent = async (id: string): Promise<CalendarEventExtended> => {
  const response = await api.get(`/calendar/events/${id}`);
  const eventData = response.data || response;
  return transformEventFromBackend(eventData);
};

/**
 * Create a new calendar event
 */
export const createCalendarEvent = async (
  event: Partial<CalendarEventExtended>
): Promise<CalendarEventExtended> => {
  const response = await api.post('/calendar/events', transformEventToBackend(event));
  const eventData = response.data?.data || response.data || response;
  return transformEventFromBackend(eventData);
};

/**
 * Update a calendar event
 */
export const updateCalendarEvent = async (
  id: string,
  event: Partial<CalendarEventExtended>
): Promise<CalendarEventExtended> => {
  const response = await api.put(`/calendar/events/${id}`, transformEventToBackend(event));
  const eventData = response.data?.data || response.data || response;
  return transformEventFromBackend(eventData);
};

/**
 * Delete a calendar event
 */
export const deleteCalendarEvent = async (id: string): Promise<void> => {
  await api.delete(`/calendar/events/${id}`);
};

export const getExternalOrganizers = async (eventId: string): Promise<Participant[]> => {
  const response = await api.get(`/calendar/events/${eventId}/external-organizers`);
  const items = response.data || response;
  if (!Array.isArray(items)) return [];
  return items.map((item: any) => ({
    id: item.id?.toString?.(),
    name: item.name,
    email: item.email || undefined,
  }));
};

export const addExternalOrganizer = async (
  eventId: string,
  payload: { name: string; email?: string }
): Promise<Participant> => {
  const response = await api.post(`/calendar/events/${eventId}/external-organizers`, payload);
  const data = response.data?.data || response.data || response;
  return {
    id: data.id?.toString?.(),
    name: data.name,
    email: data.email || undefined,
  };
};

export const deleteExternalOrganizer = async (
  eventId: string,
  organizerId: string
): Promise<void> => {
  await api.delete(`/calendar/events/${eventId}/external-organizers/${organizerId}`);
};

/**
 * Get dashboard statistics
 */
export const getCalendarStats = async (): Promise<{
  totalEvents: number;
  upcomingEvents: number;
  todayEvents: number;
}> => {
  const response = await api.get('/calendar/events/stats');
  const stats = response.data || response;
  
  return {
    totalEvents: stats.total_events || 0,
    upcomingEvents: stats.upcoming_events || 0,
    todayEvents: stats.today_events || 0,
  };
};

// Export all functions individually (no default export needed)

