 import React, { useEffect, useMemo, useState } from 'react';
 import { CalendarEventExtended, EventCategory } from '../../types/calendar';
 import emailApi from '../../api/email';
import { toast } from 'react-hot-toast';
import { Modal } from '../ui/modal';

interface EmailInvitationPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  event: CalendarEventExtended;
  category?: EventCategory;
  onSendInvitation: (recipients: string[]) => void;
}

/**
 * Email invitation preview modal with responsive email-style layout
 * Shows event details in email format with Accept/Decline buttons (UI only)
 * TODO: Connect to email service for actual sending
 */
  const EmailInvitationPreview: React.FC<EmailInvitationPreviewProps> = ({
    isOpen,
    onClose,
    event,
    category,
    onSendInvitation,
  }) => {

  const [recipients, setRecipients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
 
  const initialRecipients = useMemo(() => {
    const list: string[] = [];
    if (Array.isArray(event.organizers)) {
      for (const o of event.organizers) {
        if (o.email) list.push(o.email);
      }
    }
    if (Array.isArray(event.participants)) {
      for (const p of event.participants) {
        if (p.email) list.push(p.email);
      }
    } else if (typeof event.participants === 'string') {
      const maybe = event.participants.trim();
      if (maybe && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(maybe)) list.push(maybe);
    }
    if (Array.isArray(event.attendees)) {
      for (const a of event.attendees) {
        if (a) list.push(a);
      }
    }
    return Array.from(new Set(list));
  }, [event]);
 
  useEffect(() => {
    setRecipients(initialRecipients);
    const defaultSubject = `Invitation: ${event.title} — ${formatDate(event.start)}`;
    const messageLines = [
      `You are invited to ${event.title}.`,
      '',
      `Date & Time: ${formatDate(event.start)}`,
      `Location: ${event.location || 'Not specified'}`,
      event.description ? '' : '',
      event.description ? event.description : '',
      '',
      'Please reply to confirm attendance.',
    ];
    setSubject(defaultSubject);
    setMessage(messageLines.join('\n'));
  }, [initialRecipients, isOpen]);
 
  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const addEmail = (value: string) => {
    const email = value.trim();
    if (!email) return;
    if (!validateEmail(email)) {
      toast.error('Enter a valid email address');
      return;
    }
    setRecipients(prev => (prev.includes(email) ? prev : [...prev, email]));
    setInputValue('');
  };
 
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleSend = () => {
    if (recipients.length === 0) {
      toast.error('Add at least one recipient');
      return;
    }
    const finalSubject = subject.trim() || `Invitation: ${event.title}`;
    const finalMessage = message.trim();
    if (!finalMessage) {
      toast.error('Message body cannot be empty');
      return;
    }
    setSending(true);
    emailApi
      .send({ emails: recipients, subject: finalSubject, message: finalMessage })
      .then(() => {
        toast.success('Invitations sent');
        onSendInvitation(recipients);
        onClose();
      })
      .catch((err) => {
        const msg = err?.message || 'Failed to send invitations';
        toast.error(msg);
      })
      .finally(() => setSending(false));
  };

  const getCategoryColorClass = (color?: string) => {
    if (!color) return 'bg-blue-500';
    
    const colorMap: Record<string, string> = {
      danger: 'bg-red-500',
      success: 'bg-green-500',
      primary: 'bg-blue-500',
      warning: 'bg-amber-500',
    };
    
    return colorMap[color.toLowerCase()] || 'bg-blue-500';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-2xl">
      <div className="max-h-[80vh] overflow-y-auto">
        <div className="border-b border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">New Message</h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 transition-colors dark:text-gray-400 dark:hover:bg-gray-800"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">To</p>
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-300 bg-white p-2 dark:border-gray-700 dark:bg-gray-900">
              {recipients.map((r) => (
                <span key={r} className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                  {r}
                  <button
                    type="button"
                    onClick={() => setRecipients(prev => prev.filter(x => x !== r))}
                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    aria-label="Remove"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="email"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
                    e.preventDefault();
                    addEmail(inputValue);
                  }
                }}
                onBlur={() => addEmail(inputValue)}
                placeholder="Type email and press Enter"
                className="flex-1 min-w-[160px] bg-transparent px-2 py-1 text-sm text-gray-800 outline-none dark:text-white"
              />
            </div>
          </div>
          <div>
            <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">Subject</p>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>
          <div>
            <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">Message</p>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={10}
              placeholder="Write your message..."
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleSend}
              disabled={sending}
              className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-semibold text-white transition-colors ${sending ? 'bg-gray-400' : 'bg-[#ff9a17] hover:bg-[#d48115]'}`}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              {sending ? 'Sending…' : 'Send'}
            </button>
            <button
              onClick={onClose}
              type="button"
              className="flex-1 flex items-center justify-center gap-2 rounded-lg border-2 border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50 transition-colors dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
          </div>
          </div>
          <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              This is an automated invitation from the Calendar Management System.
            </p>
          </div>
        </div>
    </Modal>
  );
 };

export default EmailInvitationPreview;
