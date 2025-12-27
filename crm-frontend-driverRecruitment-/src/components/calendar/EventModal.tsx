import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/modal';
import { CalendarEventExtended, EventCategory, Organizer, Participant } from '../../types/calendar';
import { Candidate } from '../../types/CandidateInterface';
import { Client } from '../../types/ClientInterface';
import OrganizerSelector from './OrganizerSelector';
import * as calendarAPI from '../../api/calendar';

  interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: Partial<CalendarEventExtended>) => void;
  event?: CalendarEventExtended | null;
  selectedDate?: string;
  categories: EventCategory[];
  candidates?: Candidate[];
  clients?: Client[];
  onOpenInvitation?: () => void;
}

/**
 * Enhanced event modal with all fields including category, organizers, location, etc.
 * Integrates with existing design system and includes organizer selector
 */
const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  event,
  selectedDate = '',
  categories,
  onOpenInvitation,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selectedOrganizers, setSelectedOrganizers] = useState<Organizer[]>([]);
  const [externalOrganizers, setExternalOrganizers] = useState<Participant[]>([]);
  const [isAddOrganizerOpen, setIsAddOrganizerOpen] = useState(false);
  const [newOrganizerName, setNewOrganizerName] = useState('');
  const [newOrganizerEmail, setNewOrganizerEmail] = useState('');

  useEffect(() => {
    if (event) {
      console.log(event, 'event');
      setTitle(event.title);
      setDescription(event.description || '');
      setNotes(event.notes || '');
      const s = event.start || '';
      const e = event.end || event.start || '';
      const sParts = String(s).split('T');
      const eParts = String(e).split('T');
      setStartDate(sParts[0] || '');
      setEndDate(eParts[0] || sParts[0] || '');
      setStartTime(sParts[1]?.slice(0, 5) || '');
      setEndTime(eParts[1]?.slice(0, 5) || '');
      setLocation(event.location || '');
      setCategoryId(event.categoryId);
      setSelectedOrganizers(event.organizers || []);
      (async () => {
        try {
          const list = await calendarAPI.getExternalOrganizers(event.id);
          setExternalOrganizers(list);
        } catch {
          if (Array.isArray(event.participants)) {
            setExternalOrganizers(event.participants);
          } else if (typeof event.participants === 'string' && event.participants.trim()) {
            setExternalOrganizers([{ name: event.participants.trim() }]);
          } else {
            setExternalOrganizers([]);
          }
        }
      })();
    } else {
      setTitle('');
      setDescription('');
      setNotes('');

      // Use selected date or default to today
      const defaultDate = selectedDate || new Date().toISOString().split('T')[0];
      setStartDate(defaultDate);
      setEndDate(defaultDate);
      setStartTime('');
      setEndTime('');

      setLocation('');
      setCategoryId(categories[0]?.id || '');
      setSelectedOrganizers([]);
      setExternalOrganizers([]);
    }
  }, [event, isOpen, categories, selectedDate]);

  const handleSubmit = () => {
    if (!title.trim()) {
      alert('Please enter an event title');
      return;
    }

    if (!startDate) {
      alert('Please select a start date');
      return;
    }

    if (!categoryId) {
      alert('Please select a category');
      return;
    }

    const start = startTime ? `${startDate}T${startTime}` : startDate;
    const endBase = endDate || startDate;
    const end = endTime ? `${endBase}T${endTime}` : endBase;
    const allDay = !(startTime || endTime);

    onSave({
      title: title.trim(),
      description: description.trim(),
      start,
      end,
      location: location.trim(),
      categoryId,
      organizers: selectedOrganizers,
      allDay,
      notes: notes.trim(),
      participants: externalOrganizers,
    });

    // Reset form
    setTitle('');
    setDescription('');
    setNotes('');
    setStartDate('');
    setEndDate('');
    setLocation('');
    setCategoryId('');
    setSelectedOrganizers([]);
    setStartTime('');
    setEndTime('');
    setExternalOrganizers([]);
    setNewOrganizerName('');
    setNewOrganizerEmail('');
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} className="max-w-[700px] p-6 lg:p-10">
        <div className="flex flex-col px-2 overflow-y-auto custom-scrollbar max-h-[80vh]">
          {/* Header */}
          <div>
            <h5 className="mb-2 font-semibold text-gray-800 modal-title text-theme-xl dark:text-white/90 lg:text-2xl">
              {event ? 'Edit Event' : 'Create New Event'}
            </h5>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Plan your next big moment: schedule or edit an event to stay on track
            </p>
          </div>

          {/* Form Fields */}
          <div className="mt-8 space-y-6">
            {/* Event Title */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Event Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter event title"
                className="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
              />
            </div>

            {/* Description */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Add event details..."
                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
              />
            </div>

            {/* Category Selection */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800"
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800"
                />
                <div className="mt-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800"
                />
                <div className="mt-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800"
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Location (Optional)
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Conference Room A, Zoom link"
                className="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
              />
            </div>

            {/* External Organizers */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-400">
                Organizer
              </label>
              <button
                type="button"
                onClick={() => setIsAddOrganizerOpen(true)}
                className="mb-2 text-xs font-medium text-[#ff9a17] hover:underline"
              >
                + Add Organizer
              </button>
              <div className="relative">
                {/* <div className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 flex items-center justify-between dark:border-gray-700 dark:bg-gray-900 dark:text-white/90">
                  <span className="text-gray-400">Select option</span>
                  <svg className="h-4 w-4 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.25 8.27a.75.75 0 01-.02-1.06z" clipRule="evenodd" />
                  </svg>
                </div> */}
                <div className="mt-2 rounded-lg border border-gray-300 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
                  {externalOrganizers.length === 0 ? (
                    <div className="p-3 text-sm text-gray-500 dark:text-gray-400">No organizers added</div>
                  ) : (
                    externalOrganizers.map((p, idx) => (
                      // <div key={`${p.name}-${idx}`} className="flex items-center justify-between px-4 py-2">
                      //   <div className="flex flex-col">
                      //     <span className="text-sm text-gray-800 dark:text-white">{p.name}</span>
                      //     {p.email && (
                      //       <span className="text-xs text-gray-500 dark:text-gray-400">{p.email}</span>
                      //     )}
                      //   </div>
                      //   <button
                      //     type="button"
                      //     onClick={async () => {
                      //       const item = externalOrganizers[idx];
                      //       if (event?.id && item?.id) {
                      //         try {
                      //           await calendarAPI.deleteExternalOrganizer(event.id, item.id);
                      //         } catch {}
                      //       }
                      //       setExternalOrganizers(externalOrganizers.filter((_, i) => i !== idx));
                      //     }}
                      //     className="text-red-600 text-sm hover:text-red-700"
                      //     aria-label="Remove"
                      //     title="Remove"
                      //   >
                      //     ×
                      //   </button>
                      // </div>
                      <div key={`${p.name}-${idx}`} className="flex items-center justify-between px-4 py-2">
                        <div className="flex flex-col">
                          <span className="text-sm text-gray-800 dark:text-white">{p.name}</span>
                          {p.email && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">{p.email}</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            const item = externalOrganizers[idx];
                            if (event?.id && item?.id) {
                              try {
                                await calendarAPI.deleteExternalOrganizer(event.id, item.id);
                              } catch {}
                            }
                            setExternalOrganizers(externalOrganizers.filter((_, i) => i !== idx));
                          }}
                          className="text-red-600 text-sm hover:text-red-700"
                          aria-label="Remove"
                          title="Remove"
                        >
                          ×
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Organizer Selector */}
            <OrganizerSelector
              selectedOrganizers={selectedOrganizers}
              onSelectionChange={setSelectedOrganizers}
              notesValue={notes}
              onNotesChange={setNotes}
            />


          </div>

          {/* Footer Actions */}
          <div className="flex items-center gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 modal-footer sm:justify-end">
              {event && onOpenInvitation && (
                <button
                  onClick={onOpenInvitation}
                  type="button"
                  className="flex w-full justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] sm:w-auto"
                >
                  Send Invitations
                </button>
              )}
            <button
              onClick={onClose}
              type="button"
              className="flex w-full justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] sm:w-auto"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              type="button"
              className="flex w-full justify-center rounded-lg bg-[#ff9a17] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#d48115] sm:w-auto"
            >
              {event ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </div>
      </Modal>


      <Modal isOpen={isAddOrganizerOpen} onClose={() => setIsAddOrganizerOpen(false)} className="max-w-md p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Organizer</h3>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-400">Full name</label>
            <input
              type="text"
              value={newOrganizerName}
              onChange={(e) => setNewOrganizerName(e.target.value)}
              placeholder="Enter full name"
              className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-400">Email (optional)</label>
            <input
              type="email"
              value={newOrganizerEmail}
              onChange={(e) => setNewOrganizerEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setIsAddOrganizerOpen(false)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                const name = newOrganizerName.trim();
                const email = newOrganizerEmail.trim();
                if (!name) return;
                if (event?.id) {
                  try {
                    const created = await calendarAPI.addExternalOrganizer(event.id, { name, email: email || undefined });
                    setExternalOrganizers([...externalOrganizers, created]);
                  } catch {
                    setExternalOrganizers([...externalOrganizers, { name, email: email || undefined }]);
                  }
                } else {
                  setExternalOrganizers([...externalOrganizers, { name, email: email || undefined }]);
                }
                setNewOrganizerName('');
                setNewOrganizerEmail('');
                setIsAddOrganizerOpen(false);
              }}
              className="rounded-lg bg-[#ff9a17] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#d48115]"
            >
              Add
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default EventModal;

