import { useEffect, useState } from 'react';
import { useAppDispatch } from '../../../redux/hooks';
import { fetchClients } from '../../../redux/features/client/slice';
import { ChevronDown } from 'react-feather';
import Input from '../../../components/form/input/InputField';
import LoadingSpinner from '../../../components/ui/loader/spinner';
import Checkbox from '../../../components/form/input/Checkbox';
import Button from '../../../components/ui/button/Button';
import { Client } from '../../../types/ClientInterface';

interface PaginationState {
  nextCursor: string | null;
  prevCursor: string | null;
  hasMore: boolean;
  perPage: number;
}

interface ClientSearchModalProps {
  handleClientSelection: (clientId: number) => void; // Made required
  selectedClientIds: number[];
  clients: Client[]; // Made required
  clientStatus: 'loading' | 'idle' | 'succeeded' | 'failed'; // Made required
  clientError: string | null; // Made required
  clientPagination: PaginationState; // Made required
}

const ClientSearchModal: React.FC<ClientSearchModalProps> = ({
  clients = [],
  clientStatus,
  clientError,
  clientPagination,
  selectedClientIds,
  handleClientSelection
}) => {
  const dispatch = useAppDispatch();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    dispatch(fetchClients({ search: debouncedSearch }));
  }, [debouncedSearch, dispatch]);

  const handleLoadMore = () => {
    if (clientPagination?.nextCursor) {
      dispatch(fetchClients({ 
        cursor: clientPagination.nextCursor, 
        search: debouncedSearch 
      }));
    }
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Search and Select Client</h3>

      <Input
        name="clientSearch"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search client name or contact"
        className="mb-4"
      />

      {clientStatus === 'loading' && clients.length === 0 && (
        <LoadingSpinner size="md" />
      )}
      
      {clientError && (
        <p className="text-red-500">{clientError}</p>
      )}

      <div className="max-h-64 overflow-y-auto space-y-2">
        {clients.map((client) => (
          <label
            key={client.id}
            className="flex items-center p-2 border rounded hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
          >
            <Checkbox
              checked={selectedClientIds.includes(client.id)}
              onChange={() => handleClientSelection(client.id)}
              className="mr-2"
            />
            <div className='ml-3 flex items-center gap-2'>
              <p className="font-medium">{client.company_name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-300">
                {client.primary_contact_email || 'No email'}
              </p>
            </div>
          </label>
        ))}
      </div>

      {clientPagination?.hasMore && (
        <div className="flex justify-center mt-4">
          <Button
            variant="outline"
            onClick={handleLoadMore}
            disabled={clientStatus === 'loading'}
            className="flex items-center gap-2"
          >
            {clientStatus === 'loading' ? 'Loading...' : 'Load More'}
            {clientStatus !== 'loading' && <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      )}
    </div>
  );
};

export default ClientSearchModal;