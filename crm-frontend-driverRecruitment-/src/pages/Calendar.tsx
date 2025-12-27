import { useState, useRef, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { EventClickArg } from "@fullcalendar/core";
import { useModal } from "../hooks/useModal";
import PageMeta from "../components/common/PageMeta";
import { toast } from "react-hot-toast";

// Import calendar components
import {
  DashboardStats,
  CategoryManager,
  CategoryModal,
  ReminderPopup,
  EmailInvitationPreview,
  EventModal,
} from "../components/calendar";

// Import types
import {
  CalendarEventExtended,
  EventCategory,
  EventNotification,
  TabType,
  DashboardStats as DashboardStatsType,
} from "../types/calendar";
import { Candidate } from "../types/CandidateInterface";
import { Client } from "../types/ClientInterface";

// Import API functions
import * as calendarAPI from "../api/calendar";
import { getCandidates } from "../api/candidates";
import { getClients } from "../api/clients";

const Calendar: React.FC = () => {
  // Tab and UI state
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [loading, setLoading] = useState(false);

  // Event state
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventExtended | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [events, setEvents] = useState<CalendarEventExtended[]>([]);
  const calendarRef = useRef<FullCalendar>(null);
  const eventModal = useModal();

  // Category state
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | null>(null);
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const categoryModal = useModal();

  // Candidates and Clients state
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [daysWithEvents, setDaysWithEvents] = useState<Set<string>>(new Set());

  // Notification state (TODO: Implement notifications in future)
  const [showReminderPopup, setShowReminderPopup] = useState(false);
  const [activeReminder] = useState<EventNotification | null>(null);

  // Invitation state
  const invitationModal = useModal();

  // Load data from API
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // Load categories, events, candidates, and clients in parallel
      const [categoriesData, eventsData, candidatesData, clientsData] = await Promise.all([
        calendarAPI.getEventCategories(),
        calendarAPI.getCalendarEvents(),
        getCandidates(),
        getClients(),
      ]);

      setCategories(categoriesData);
      setEvents(eventsData);
      setCandidates(candidatesData);
      setClients(clientsData);

      // Initialize default categories if none exist
      if (categoriesData.length === 0) {
        await initializeDefaultCategories();
      }
    } catch (error: any) {
      console.error('Failed to load calendar data:', error);
      toast.error('Failed to load calendar data');
      
      // Initialize with default categories on error
      await initializeDefaultCategories();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const s = new Set<string>();
    for (const e of events) {
      const startStr = String(e.start || '').split('T')[0];
      const endStr = String(e.end || startStr || '');
      if (!startStr) continue;
      const start = new Date(startStr + 'T00:00:00');
      const end = new Date(endStr + 'T00:00:00');
      let d = new Date(start);
      while (d.getTime() <= end.getTime()) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        s.add(`${y}-${m}-${day}`);
        d.setDate(d.getDate() + 1);
      }
    }
    setDaysWithEvents(s);
  }, [events]);

  const initializeDefaultCategories = async () => {
    const defaultCategories = [
      { name: 'Team Meeting', color: 'primary', description: 'Regular team meetings and standups' },
      { name: 'Client Call', color: 'success', description: 'Client interactions and presentations' },
      { name: 'Training', color: 'warning', description: 'Training sessions and workshops' },
      { name: 'Important', color: 'danger', description: 'High priority events' },
    ];

    try {
      const createdCategories = await Promise.all(
        defaultCategories.map(cat => calendarAPI.createEventCategory(cat))
      );
      setCategories(createdCategories);
    } catch (error) {
      console.error('Failed to create default categories:', error);
    }
  };


  // Helper functions for dashboard stats
  const calculateStats = (): DashboardStatsType => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    return {
      totalEvents: events.length,
      upcomingEvents: events.filter(e => new Date(e.start) >= now).length,
      todayEvents: events.filter(e => e.start === today).length,
      totalCategories: categories.length,
    };
  };

  const getUpcomingEvents = (): CalendarEventExtended[] => {
    const now = new Date();
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);

    return events
      .filter(e => {
        const eventDate = new Date(e.start);
        return eventDate >= now && eventDate <= nextWeek;
      })
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
      .slice(0, 5);
  };

  // Event handlers
  const handleDateSelect = (selectInfo: any) => {
    setSelectedEvent(null);
    // Extract the date from selectInfo
    const dateStr = selectInfo?.startStr || selectInfo?.start?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0];
    setSelectedDate(dateStr);
    eventModal.openModal();
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = events.find(e => e.id === clickInfo.event.id);
    if (event) {
      setSelectedEvent(event);
      eventModal.openModal();
    }
  };

  const handleSaveEvent = async (eventData: Partial<CalendarEventExtended>) => {
    try {
      setLoading(true);
      
      const hasOrganizers = eventData.organizers && eventData.organizers.length > 0;
      
      if (selectedEvent) {
        // Update existing event
        const updatedEvent = await calendarAPI.updateCalendarEvent(selectedEvent.id, eventData);
        setEvents(prevEvents =>
          prevEvents.map(e => (e.id === selectedEvent.id ? updatedEvent : e))
        );
        toast.success('Event updated successfully');
        
        if (hasOrganizers) {
          toast.success('📧 Email invitations sent to participants', { duration: 4000 });
        }
      } else {
        // Create new event
        const newEvent = await calendarAPI.createCalendarEvent(eventData);
        setEvents(prevEvents => [...prevEvents, newEvent]);
        const ext = Array.isArray(eventData.participants) ? eventData.participants : [];
        if (ext.length > 0) {
          try {
            await Promise.all(
              ext.map(p => calendarAPI.addExternalOrganizer(newEvent.id, { name: p.name, email: p.email }))
            );
          } catch {}
        }
        toast.success('Event created successfully');
        
        if (hasOrganizers) {
          toast.success('📧 Email invitations sent to participants', { duration: 4000 });
        }
      }

      eventModal.closeModal();
      setSelectedEvent(null);
      setSelectedDate('');
    } catch (error: any) {
      console.error('Failed to save event:', error);
      toast.error(error.response?.data?.message || 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  // Category handlers
  const handleEditCategory = (category: EventCategory) => {
    setSelectedCategory(category);
    setIsEditingCategory(true);
    categoryModal.openModal();
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      setLoading(true);
      await calendarAPI.deleteEventCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success('Category deleted successfully');
    } catch (error: any) {
      console.error('Failed to delete category:', error);
      toast.error(error.response?.data?.message || 'Failed to delete category');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCategoryModal = () => {
    setSelectedCategory(null);
    setIsEditingCategory(false);
    categoryModal.openModal();
  };

  const handleSaveCategory = async (categoryData: Omit<EventCategory, 'id' | 'createdAt'>) => {
    try {
      setLoading(true);
      
      if (isEditingCategory && selectedCategory) {
        // Update category
        const updatedCategory = await calendarAPI.updateEventCategory(selectedCategory.id, categoryData);
        setCategories(prev =>
          prev.map(c => (c.id === selectedCategory.id ? updatedCategory : c))
        );
        toast.success('Category updated successfully');
      } else {
        // Create category
        const newCategory = await calendarAPI.createEventCategory(categoryData);
        setCategories(prev => [...prev, newCategory]);
        toast.success('Category created successfully');
      }

      categoryModal.closeModal();
      setSelectedCategory(null);
    } catch (error: any) {
      console.error('Failed to save category:', error);
      toast.error(error.response?.data?.message || 'Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  // Note: Candidates and Clients are managed from their respective pages
  // This component only uses them for selection

  // Notification handlers (TODO: Implement notifications in future)
  const handleReminderDismiss = () => {
    setShowReminderPopup(false);
  };

  // Invitation handlers
  const handleSendInvitation = (recipients: string[]) => {
    console.log('Sending invitation to:', recipients);
    // TODO: Implement email sending
  };

  // Helper function to map category colors to CSS classes
  const getCategoryColor = (color?: string): string => {
    if (!color) return '#3788d8';

    const colorMap: Record<string, string> = {
      danger: '#ef4444',
      success: '#22c55e',
      primary: '#3788d8',
      warning: '#f59e0b',
    };

    return colorMap[color.toLowerCase()] || colorMap.primary;
  };

  return (
    <>
      <PageMeta
        title="Event & Calendar Management | Modern Dashboard"
        description="Professional calendar and event management system with categories, reminders, and invitations"
      />

      <div className="space-y-6">
        {/* Header with Notification Bell */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Event & Calendar Management
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage events, categories, and stay organized with reminders
            </p>
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 dark:border-gray-800">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium transition-colors ${activeTab === 'dashboard'
                  ? 'border-[#ff9a17] text-[#ff9a17]'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium transition-colors ${activeTab === 'calendar'
                  ? 'border-[#ff9a17] text-[#ff9a17]'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Calendar
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium transition-colors ${activeTab === 'categories'
                  ? 'border-[#ff9a17] text-[#ff9a17]'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              Categories
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="min-h-[600px]">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-3">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-[#ff9a17]"></div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Loading calendar data...</p>
              </div>
            </div>
          )}

          {/* Dashboard Tab */}
          {!loading && activeTab === 'dashboard' && (
            <DashboardStats
              stats={calculateStats()}
              upcomingEvents={getUpcomingEvents()}
              categories={categories}
              onCreateEvent={() => {
                setSelectedEvent(null);
                setSelectedDate(new Date().toISOString().split('T')[0]);
                eventModal.openModal();
              }}
              onCreateCategory={handleOpenCategoryModal}
              onEventClick={(event) => {
                setSelectedEvent(event);
                eventModal.openModal();
              }}
            />
          )}

          {/* Calendar Tab */}
          {!loading && activeTab === 'calendar' && (
            <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="custom-calendar">
                <FullCalendar
                  ref={calendarRef}
                  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                  initialView="dayGridMonth"
                  headerToolbar={{
                    left: 'prev,next addEventButton',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay',
                  }}
                  events={events.map(event => {
                    const category = categories.find(c => c.id === event.categoryId);
                    return {
                      id: event.id,
                      title: event.title,
                      start: event.start,
                      end: event.end,
                      allDay: event.allDay,
                      backgroundColor: getCategoryColor(category?.color),
                      borderColor: getCategoryColor(category?.color),
                    };
                  })}
                  dayCellClassNames={(arg) => {
                    const y = arg.date.getFullYear();
                    const m = String(arg.date.getMonth() + 1).padStart(2, '0');
                    const d = String(arg.date.getDate()).padStart(2, '0');
                    const key = `${y}-${m}-${d}`;
                    return daysWithEvents.has(key) ? ['has-event-day'] : [];
                  }}
                  selectable={true}
                  select={handleDateSelect}
                  eventClick={handleEventClick}
                  eventContent={renderEventContent}
                  customButtons={{
                    addEventButton: {
                      text: 'Add Event +',
                      click: () => {
                        setSelectedEvent(null);
                        setSelectedDate(new Date().toISOString().split('T')[0]);
                        eventModal.openModal();
                      },
                    },
                  }}
                />
              </div>
            </div>
          )}

          {/* Categories Tab */}
          {!loading && activeTab === 'categories' && (
            <CategoryManager
              categories={categories}
              onAddCategory={handleOpenCategoryModal}
              onEditCategory={handleEditCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}
        </div>
      </div>

      {/* Event Modal */}
      <EventModal
        isOpen={eventModal.isOpen}
        onClose={eventModal.closeModal}
        onSave={handleSaveEvent}
        event={selectedEvent}
        selectedDate={selectedDate}
        categories={categories}
        candidates={candidates}
        clients={clients}
        onOpenInvitation={() => invitationModal.openModal()}
      />

      {/* Category Modal */}
      <CategoryModal
        isOpen={categoryModal.isOpen}
        onClose={categoryModal.closeModal}
        onSave={handleSaveCategory}
        category={selectedCategory}
        isEditing={isEditingCategory}
      />

      {selectedEvent && (
        <EmailInvitationPreview
          isOpen={invitationModal.isOpen}
          onClose={invitationModal.closeModal}
          event={selectedEvent}
          category={categories.find(c => c.id === selectedEvent.categoryId)}
          onSendInvitation={handleSendInvitation}
        />
      )}

      {/* Reminder Popup */}
      {showReminderPopup && activeReminder && (
        <ReminderPopup
          notification={activeReminder}
          onDismiss={handleReminderDismiss}
          onViewEvent={() => {
            const event = events.find(e => e.id === activeReminder.eventId);
            if (event) {
              setSelectedEvent(event);
              eventModal.openModal();
            }
            setShowReminderPopup(false);
          }}
        />
      )}
    </>
  );
};

// Helper function for rendering event content in FullCalendar
const renderEventContent = (eventInfo: any) => {
  return (
    <div className="event-fc-color flex fc-event-main p-1 rounded-sm">
      <div className="fc-daygrid-event-dot"></div>
      <div className="fc-event-time">{eventInfo.timeText}</div>
      <div className="fc-event-title">{eventInfo.event.title}</div>
    </div>
  );
};

export default Calendar;
