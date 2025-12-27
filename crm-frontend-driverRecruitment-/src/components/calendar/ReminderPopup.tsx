import React from 'react';
import { EventNotification } from '../../types/calendar';

interface ReminderPopupProps {
  notification: EventNotification;
  onDismiss: () => void;
  onViewEvent: () => void;
}

/**
 * Popup reminder component that appears before an event starts
 * UI-only implementation for demonstration purposes
 * TODO: Integrate with real-time notification system
 */
const ReminderPopup: React.FC<ReminderPopupProps> = ({
  notification,
  onDismiss,
  onViewEvent,
}) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 max-w-sm animate-slide-up">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-2xl dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className="rounded-full bg-[#ff9a17] p-2 shrink-0">
            <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-semibold text-gray-900 dark:text-white">
                Event Reminder
              </h4>
              <button
                onClick={onDismiss}
                className="shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <p className="mt-1 text-sm font-medium text-gray-800 dark:text-gray-200">
              {notification.title}
            </p>
            
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {notification.message}
            </p>

            {/* Actions */}
            <div className="mt-3 flex gap-2">
              <button
                onClick={onViewEvent}
                className="flex-1 rounded-lg bg-[#ff9a17] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#d48115]"
              >
                View Event
              </button>
              <button
                onClick={onDismiss}
                className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReminderPopup;

