import { useEffect, useState } from 'react';
import { X, Send, ExternalLink } from 'react-feather';
import Button from '../ui/button/Button';
import Input from '../form/input/InputField';
import Checkbox from '../form/input/Checkbox';
import LoadingSpinner from '../ui/loader/spinner';
import smsApi, { SmsCandidate, SmsFilters } from '../../api/sms';
import { toast } from 'react-hot-toast';

interface SmsModalProps {
  isOpen: boolean;
  onClose: () => void;
  industryOptions?: Array<{ id: number; name: string }>;
  roleOptions?: Array<{ id: number; name: string }>;
  areaOptions?: Array<{ id: number; name: string }>;
  classOptions?: Array<{ id: number; name: string }>;
}

const SmsModal: React.FC<SmsModalProps> = ({
  isOpen,
  onClose,
  industryOptions = [],
  roleOptions = [],
  areaOptions = [],
  classOptions = [],
}) => {
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [candidates, setCandidates] = useState<SmsCandidate[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const [additionalNumbers, setAdditionalNumbers] = useState('');
  
  // Filters
  const [filters, setFilters] = useState<SmsFilters>({
    search: '',
    industry_id: undefined,
    role_id: undefined,
    area_id: undefined,
    class_id: undefined,
    availability: '',
    in_roster: undefined,
    contractor: undefined,
    has_phone: true,
  });

  const availabilityOptions = ['Available', 'Unavailable', 'Part-time', 'Full-time'];

  // Fetch candidates when filters change
  useEffect(() => {
    if (isOpen) {
      fetchCandidates();
    }
  }, [isOpen, filters]);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const response = await smsApi.getCandidates(filters);
      setCandidates(response.data.candidates || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to fetch candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof SmsFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      industry_id: undefined,
      role_id: undefined,
      area_id: undefined,
      class_id: undefined,
      availability: '',
      in_roster: undefined,
      contractor: undefined,
      has_phone: true,
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.length === candidates.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(candidates.map(c => c.id));
    }
  };

  const handleToggleCandidate = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const getSelectedNumbers = (): string[] => {
    const candidateNumbers = candidates
      .filter(c => selectedIds.includes(c.id))
      .map(c => c.phone)
      .filter(Boolean);

    // Parse additional numbers
    const extra = additionalNumbers
      .split(/[\s,\n]+/)
      .map(n => n.trim())
      .filter(Boolean);

    return [...candidateNumbers, ...extra];
  };

  const handleSend = async () => {
    const numbers = getSelectedNumbers();
    
    if (numbers.length === 0) {
      toast.error('Please select at least one candidate or add phone numbers');
      return;
    }

    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setSending(true);
    try {
      const response = await smsApi.send({ numbers, message });
      toast.success(response.data.message || 'SMS sent successfully!');
      setMessage('');
      setAdditionalNumbers('');
      setSelectedIds([]);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to send SMS');
    } finally {
      setSending(false);
    }
  };

  const handleOpenPortal = async () => {
    const numbers = getSelectedNumbers();
    
    if (numbers.length === 0) {
      toast.error('Please select at least one candidate');
      return;
    }

    try {
      const response = await smsApi.getPortalUrl({ numbers, message });
      if (response.data.url) {
        window.open(response.data.url, '_blank');
        
        // Copy numbers to clipboard
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(numbers.join(', '));
          toast.success('Numbers copied to clipboard!');
        }
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Portal not configured');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">SMS</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Search, filter, select candidates, compose, and send.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Filters */}
        <div className="p-5 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <div className="grid grid-cols-12 gap-3">
            {/* Search */}
            <div className="col-span-12 md:col-span-4">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                Search
              </label>
              <Input
                type="search"
                placeholder="Name or phone…"
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="text-sm"
              />
            </div>

            {/* Industry */}
            <div className="col-span-12 md:col-span-4">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                Industry
              </label>
              <select
                value={filters.industry_id || ''}
                onChange={(e) => handleFilterChange('industry_id', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">(any)</option>
                {industryOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>

            {/* Role */}
            <div className="col-span-12 md:col-span-4">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                Role
              </label>
              <select
                value={filters.role_id || ''}
                onChange={(e) => handleFilterChange('role_id', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">(any)</option>
                {roleOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>

            {/* Area */}
            <div className="col-span-12 md:col-span-4">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                Area
              </label>
              <select
                value={filters.area_id || ''}
                onChange={(e) => handleFilterChange('area_id', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">(any)</option>
                {areaOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>

            {/* Class */}
            <div className="col-span-12 md:col-span-4">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                Class
              </label>
              <select
                value={filters.class_id || ''}
                onChange={(e) => handleFilterChange('class_id', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">(any)</option>
                {classOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>

            {/* Availability */}
            <div className="col-span-12 md:col-span-4">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                Availability
              </label>
              <select
                value={filters.availability || ''}
                onChange={(e) => handleFilterChange('availability', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">(any)</option>
                {availabilityOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* Checkboxes */}
            <div className="col-span-12 flex flex-wrap gap-4 items-center pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.in_roster === true}
                  onChange={(checked) => handleFilterChange('in_roster', checked ? true : undefined)}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">In roster</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.contractor === true}
                  onChange={(checked) => handleFilterChange('contractor', checked ? true : undefined)}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Contractors</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.has_phone === true}
                  onChange={(checked) => handleFilterChange('has_phone', checked ? true : undefined)}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Has phone</span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="col-span-12 flex gap-2 pt-1">
              <Button onClick={fetchCandidates} variant="primary" size="sm" className="px-6">
                Apply
              </Button>
              <Button onClick={handleClearFilters} variant="outline" size="sm" className="px-4">
                Clear
              </Button>
            </div>
          </div>
        </div>

        {/* Content - Split Layout */}
        <div className="flex-1 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 h-full">
            {/* Left: Candidate List */}
            <div className="border-r border-gray-200 dark:border-gray-700 flex flex-col">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Candidates ({candidates.length})
                  </h3>
                  <button
                    onClick={handleSelectAll}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {selectedIds.length === candidates.length && candidates.length > 0 ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Selected: {selectedIds.length}
                </p>
              </div>

              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <LoadingSpinner size="md" />
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto">
                  {candidates.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-center py-12 px-4">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">No candidates found</p>
                        <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Try adjusting your filters</p>
                      </div>
                    </div>
                  ) : (
                    <table className="w-full">
                      <thead className="bg-gray-50 dark:bg-gray-900 sticky top-0 border-b border-gray-200 dark:border-gray-700">
                        <tr>
                          <th className="px-4 py-2.5 text-left">
                            <Checkbox
                              checked={selectedIds.length === candidates.length && candidates.length > 0}
                              onChange={handleSelectAll}
                            />
                          </th>
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Name
                          </th>
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Phone
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                        {candidates.map((candidate) => (
                          <tr
                            key={candidate.id}
                            className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                            onClick={() => handleToggleCandidate(candidate.id)}
                          >
                            <td className="px-4 py-3">
                              <Checkbox
                                checked={selectedIds.includes(candidate.id)}
                                onChange={() => handleToggleCandidate(candidate.id)}
                              />
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                              {candidate.name}
                            </td>
                            <td className="px-4 py-3 text-sm font-mono text-gray-600 dark:text-gray-400">
                              {candidate.phone || 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>

            {/* Right: Message Composer */}
            <div className="flex flex-col bg-white dark:bg-gray-800">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Message</h3>
              </div>

              <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                    Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your SMS message here..."
                    className="w-full h-40 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    maxLength={1000}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                    {message.length} / 1000 characters
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                    Additional numbers
                  </label>
                  <Input
                    type="text"
                    value={additionalNumbers}
                    onChange={(e) => setAdditionalNumbers(e.target.value)}
                    placeholder="+6421…, 021…, +64…"
                    className="text-sm"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                    Tip: separate with commas, spaces, or new lines
                  </p>
                </div>
              </div>

              <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    onClick={handleSend}
                    variant="primary"
                    disabled={sending || loading}
                    className="flex items-center gap-2 px-4"
                    size="sm"
                  >
                    {sending ? (
                      <>
                        <LoadingSpinner size="sm" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        Send
                      </>
                    )}
                  </Button>

                  <Button
                    onClick={handleOpenPortal}
                    variant="outline"
                    disabled={loading}
                    className="flex items-center gap-2 px-3"
                    size="sm"
                  >
                    <ExternalLink size={14} />
                    Open in SMS Portal
                  </Button>

                  <span className="ml-auto px-3 py-1.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md text-xs text-gray-700 dark:text-gray-300">
                    {getSelectedNumbers().length} recipients
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmsModal;
