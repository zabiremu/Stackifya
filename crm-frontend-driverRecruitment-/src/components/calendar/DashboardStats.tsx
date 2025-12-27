import React from 'react';
import { DashboardStats, CalendarEventExtended, EventCategory } from '../../types/calendar';

interface DashboardStatsProps {
  stats: DashboardStats;
  upcomingEvents: CalendarEventExtended[];
  categories: EventCategory[];
  onCreateEvent: () => void;
  onCreateCategory: () => void;
  onEventClick: (event: CalendarEventExtended) => void;
}

/**
 * Dashboard component showing overview statistics, upcoming events, and quick actions
 * Uses mock data and existing design system patterns
 */
const DashboardStatsComponent: React.FC<DashboardStatsProps> = ({
  stats,
  upcomingEvents,
  categories,
  onCreateEvent,
  onCreateCategory,
  onEventClick,
}) => {
  const getColorClass = (color: string) => {
    const colorMap: Record<string, string> = {
      danger: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
      success: 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
      primary: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
      warning: 'bg-amber-100 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
    };
    return colorMap[color.toLowerCase()] || colorMap.primary;
  };

  return (
    <div className="space-y-6">
      {/* Header with Quick Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Your events and activities at a glance
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCreateCategory}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Create Category
          </button>
          <button
            onClick={onCreateEvent}
            className="flex items-center gap-2 rounded-lg bg-[#ff9a17] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#d48115]"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Event
          </button>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Events
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {stats.totalEvents}
              </p>
            </div>
            <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/20">
              <svg className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Upcoming
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {stats.upcomingEvents}
              </p>
            </div>
            <div className="rounded-full bg-green-100 p-3 dark:bg-green-900/20">
              <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Today
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {stats.todayEvents}
              </p>
            </div>
            <div className="rounded-full bg-purple-100 p-3 dark:bg-purple-900/20">
              <svg className="h-6 w-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Categories
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {stats.totalCategories}
              </p>
            </div>
            <div className="rounded-full bg-amber-100 p-3 dark:bg-amber-900/20">
              <svg className="h-6 w-6 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Events List */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Upcoming Events
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Next 7 days
          </span>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-gray-100 p-4 dark:bg-gray-800">
              <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              No upcoming events
            </p>
            <button
              onClick={onCreateEvent}
              className="mt-4 rounded-lg bg-[#ff9a17] px-4 py-2 text-sm font-medium text-white hover:bg-[#d48115]"
            >
              Create Your First Event
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingEvents.map((event) => {
              const category = categories.find(c => c.id === event.categoryId);
              const eventDate = new Date(event.start);
              
              return (
                <div
                  key={event.id}
                  onClick={() => onEventClick(event)}
                  className="flex items-center gap-4 rounded-lg border border-gray-200 p-4 transition-all hover:border-gray-300 hover:shadow-sm cursor-pointer dark:border-gray-800 dark:hover:border-gray-700"
                >
                  <div className="flex flex-col items-center rounded-lg bg-gray-100 px-3 py-2 min-w-[60px] dark:bg-gray-800">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      {eventDate.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {eventDate.getDate()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 truncate dark:text-white">
                      {event.title}
                    </h4>
                    {event.description && (
                      <p className="mt-1 text-sm text-gray-600 truncate dark:text-gray-400">
                        {event.description}
                      </p>
                    )}
                    {category && (
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium" style={{
                        backgroundColor: getColorClass(category.color).includes('bg-red') ? 'rgba(239, 68, 68, 0.1)' :
                                       getColorClass(category.color).includes('bg-green') ? 'rgba(34, 197, 94, 0.1)' :
                                       getColorClass(category.color).includes('bg-blue') ? 'rgba(59, 130, 246, 0.1)' :
                                       'rgba(245, 158, 11, 0.1)'
                      }}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          category.color.toLowerCase() === 'danger' ? 'bg-red-600' :
                          category.color.toLowerCase() === 'success' ? 'bg-green-600' :
                          category.color.toLowerCase() === 'primary' ? 'bg-blue-600' :
                          'bg-amber-600'
                        }`} />
                        <span className={`${
                          category.color.toLowerCase() === 'danger' ? 'text-red-700 dark:text-red-400' :
                          category.color.toLowerCase() === 'success' ? 'text-green-700 dark:text-green-400' :
                          category.color.toLowerCase() === 'primary' ? 'text-blue-700 dark:text-blue-400' :
                          'text-amber-700 dark:text-amber-400'
                        }`}>
                          {category.name}
                        </span>
                      </div>
                    )}
                  </div>
                  {event.organizers.length > 0 && (
                    <div className="hidden sm:flex items-center -space-x-2">
                      {event.organizers.slice(0, 3).map((organizer) => (
                        <div
                          key={organizer.id}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ff9a17] text-xs font-semibold text-white border-2 border-white dark:border-gray-900"
                          title={organizer.name}
                        >
                          {organizer.name.charAt(0).toUpperCase()}
                        </div>
                      ))}
                      {event.organizers.length > 3 && (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-300 text-xs font-semibold text-gray-700 border-2 border-white dark:border-gray-900 dark:bg-gray-700 dark:text-gray-300">
                          +{event.organizers.length - 3}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardStatsComponent;

