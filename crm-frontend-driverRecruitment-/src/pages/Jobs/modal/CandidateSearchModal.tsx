import { useEffect, useState } from 'react';
import { useAppDispatch } from '../../../redux/hooks';

import { ChevronDown } from 'react-feather';
import Input from '../../../components/form/input/InputField';
import LoadingSpinner from '../../../components/ui/loader/spinner';
import Checkbox from '../../../components/form/input/Checkbox';
import Button from '../../../components/ui/button/Button';
import { Candidate } from '../../../types/CandidateInterface';
import { fetchCandidates } from '../../../redux/features/candidate/slice';


interface PaginationState {
  nextCursor: string | null;
  prevCursor: string | null;
  hasMore: boolean;
  perPage: number;
}

interface CandidateSearchModalProps {
  handleCandidateSelection: (candidateId: number) => void; // Made required
  selectedCandidateIds: number[];
  candidates: Candidate[]; // Made required
  candidateStatus: 'loading' | 'idle' | 'succeeded' | 'failed'; // Made required
  candidateError: string | null; // Made required
  candidatePagination: PaginationState; // Made required
}

const CandidateSearchModal: React.FC<CandidateSearchModalProps> = ({
  candidates = [],
  candidateStatus,
  candidateError,
  candidatePagination,
  selectedCandidateIds,
  handleCandidateSelection
}) => {
  const dispatch = useAppDispatch();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL  || '';
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    dispatch(fetchCandidates({ search: debouncedSearch }));
  }, [debouncedSearch, dispatch]);

  const handleLoadMore = () => {
    if (candidatePagination?.nextCursor) {
      dispatch(fetchCandidates({ 
        cursor: candidatePagination.nextCursor, 
        search: debouncedSearch 
      }));
    }
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Search and Select candidate</h3>

      <Input
        name="candidateSearch"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search candidate name or contact"
        className="mb-4"
      />

      {candidateStatus === 'loading' && candidates.length === 0 && (
        <LoadingSpinner size="md" />
      )}
      
      {candidateError && (
        <p className="text-red-500">{candidateError}</p>
      )}

      <div className="max-h-64 overflow-y-auto space-y-2">
     {candidates.map((candidate) => (
  <label
    key={candidate.id}
    className="flex items-center p-4 border rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition"
  >
    <Checkbox
      checked={selectedCandidateIds.includes(candidate.id)}
      onChange={() => handleCandidateSelection(candidate.id)}
  className="mr-2"
    />

     {candidate.candidate_image && (
                        <div className="w-10 h-10 ml-2.5 rounded-full overflow-hidden bg-gray-100">
                          <img
                            src={`${BACKEND_URL}/storage/${candidate.candidate_image}`}
                            alt={candidate.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

    <div className="ml-4">
      <p className="font-semibold text-gray-900 dark:text-white">{candidate.name}</p>
      <p className="text-sm text-gray-600 dark:text-gray-300">{candidate.email || 'No email'}</p>
      <p className="text-sm text-gray-600 dark:text-gray-300">{candidate.phone || 'N/A'}</p>
    </div>
  </label>
))}
      </div>

      {candidatePagination?.hasMore && (
        <div className="flex justify-center mt-4">
          <Button
            variant="outline"
            onClick={handleLoadMore}
            disabled={candidateStatus === 'loading'}
            className="flex items-center gap-2"
          >
            {candidateStatus === 'loading' ? 'Loading...' : 'Load More'}
            {candidateStatus !== 'loading' && <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CandidateSearchModal;