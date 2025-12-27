import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";
import Badge from "../../ui/badge/Badge";
import { useEffect, useState } from "react";
import Button from "../../ui/button/Button";
import LoadingSpinner from "../../ui/loader/spinner";
import { ChevronDown, MoreHorizontal } from "react-feather";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { deleteClient, fetchClients } from "../../../redux/features/client/slice";
import { Dropdown } from "../../ui/dropdown/Dropdown";
import { DropdownItem } from "../../ui/dropdown/DropdownItem";
import { useNavigate } from "react-router";
import { Modal } from "../../ui/modal";

interface DeleteConfirmationContentProps {
  clientName: string;
  onCancel: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}



interface ClientListTableProps {
  searchTerm: string;
      industryFilter?: string;
      rosterFilter?:string;
}
export default function ClientListTable({ searchTerm, industryFilter,rosterFilter }: ClientListTableProps) {
  const dispatch = useAppDispatch();
  const { clients, status, error, pagination } = useAppSelector((s) => s.client);
const [previousFilters, setPreviousFilters] = useState("");
  const navigate = useNavigate();
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);


  // Combined effect for initial load and search
useEffect(() => {
  const debounceTimer = setTimeout(() => {
    const current = JSON.stringify({ searchTerm,  industryFilter ,rosterFilter});
   console.log(current !== previousFilters)
    if (current !== previousFilters) {
      dispatch(fetchClients({
        search: searchTerm,
        filters: {
          include_in_roster: rosterFilter ,
          industry: industryFilter
        }
      }));
      setPreviousFilters(current);
    }
  }, 300);

  return () => clearTimeout(debounceTimer);
}, [searchTerm, industryFilter,rosterFilter, dispatch]);
  // Initial load


  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "A":
        return "success";
      case "B":
        return "warning";
      case "C":
        return "error";
      default:
        return "info";
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-NZ", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const handleLoadMore = () =>
    pagination.nextCursor &&
    dispatch(fetchClients({ cursor: pagination.nextCursor }));

  const toggleDropdown = (id: number) => {
    setOpenDropdownId((prev) => (prev === id ? null : id));
  };

  const closeDropdown = () => setOpenDropdownId(null);

    const handleDeleteClick = (client: { id: number; company_name: string }) => {
    setClientToDelete({ id: client.id, name: client.company_name });
    setDeleteModalOpen(true);
    closeDropdown();
  };

  const handleConfirmDelete = async () => {
    if (!clientToDelete) return;
    
    setIsDeleting(true);
    try {
      await dispatch(deleteClient(clientToDelete.id)).unwrap();
      // Optionally show a success toast here
      dispatch(fetchClients({})); // Refresh the list
      setDeleteModalOpen(false);
    } catch (error) {
      console.error("Failed to delete client:", error);
      // Optionally show an error toast here
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
    setClientToDelete(null);
  };

const DeleteConfirmationContent = ({
  clientName,
  onCancel,
  onConfirm,
  isDeleting = false,
}: DeleteConfirmationContentProps) => {
  return (
    <div className="p-6 max-w-md w-full">
  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
    Confirm Deletion
  </h3>
  <p className="text-gray-600 dark:text-gray-300 mb-6">
    Are you sure you want to delete{" "}
    <span className="font-semibold text-red-600 dark:text-red-400">{clientName}</span>?{" "}
    This action cannot be undone.
  </p>
  <div className="flex justify-end space-x-3">
    <button
      onClick={onCancel}
      disabled={isDeleting}
      className="px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
    >
      Cancel
    </button>
    <button
      onClick={onConfirm}
      disabled={isDeleting}
      className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white font-medium transition flex items-center justify-center min-w-[90px]"
    >
      {isDeleting ? (
        <span className="animate-pulse">Deleting...</span>
      ) : (
        "Delete"
      )}
    </button>
  </div>
</div>

  );
};


  if (status === "loading" && clients.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="text-red-600 p-6 text-center bg-red-50 rounded-md">
        {error}
      </div>
    );
  }

if (clients.length === 0) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fadeIn">
      <div className="bg-gray-100 dark:bg-gray-700 p-6 rounded-full mb-6">
        <svg
          className="w-12 h-12 text-gray-400 dark:text-gray-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 16h8m-4-4v4m0-10a4 4 0 100 8 4 4 0 000-8zm0 0V4m0 4v4"
          />
        </svg>
      </div>
      <p className="text-xl font-semibold text-gray-700 dark:text-gray-200">
        No clients found
      </p>
      <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm max-w-md">
        We couldn't find any matching results. Try adjusting your search or add a new client to get started.
      </p>
     
    </div>
  );
}



  return (
    <>
      
       <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl overflow-hidden">
       <Modal 
        isOpen={deleteModalOpen} 
        onClose={handleCancelDelete}
        className="max-w-md"
      >
        <DeleteConfirmationContent
          clientName={clientToDelete?.name || ""}
          onCancel={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          isDeleting={isDeleting}
        />
      </Modal>
      <div className="overflow-x-auto">
        <Table className="min-w-full">
          <TableHeader className="bg-gray-50 dark:bg-gray-700">
            <TableRow>
              {["Company","Industry", "Contact", "Status", "Created", ""].map(
                (label) => (
                  <TableCell
                    key={label}
                    isHeader
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide"
                  >
                    {label}
                  </TableCell>
                )
              )}
            </TableRow>
          </TableHeader>

          <TableBody>
            {clients.map((client, idx) => {
              
         const isDropdownOpen = openDropdownId === client.id;
              const industries = Array.isArray(client.industry)
            ? client.industry.map((i: { name: string }) => i.name).join(", ")
            : "N/A";
         
              return (
                <TableRow
                  key={client.id}
                  className={`
                    ${idx % 2 === 0 ? "bg-white dark:bg-gray-800" : "bg-gray-50 dark:bg-gray-700"}
                    hover:bg-gray-100 dark:hover:bg-gray-600
                  `}
                
                >
                  {/* Company */}
                  <TableCell className="px-6 py-4">

                <p
                  className="font-medium text-gray-900 dark:text-gray-100 cursor-pointer hover:underline"
                        onClick={() => {
                          navigate(`/clients/view?id=${client.id}`);
  
                        }}
                      >
                        {client.company_name}
                      </p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {client.include_in_roster ? "In Roster" : "Not in Roster"}
                    </p>
                  </TableCell>
          
                  {/* Industry */}
                  <TableCell className="px-6 py-4 text-gray-700 dark:text-gray-300">
                    <Badge color="dark" size="sm">{industries || 'N/A'}</Badge>  
                  </TableCell>

                  {/* Contact */}
                  <TableCell className="px-6 py-4">
                    <p className="text-gray-800 dark:text-gray-200">
                      {client.primary_contact_name || "N/A"}
                    </p>
                    {client.primary_contact_phone && (
                      <a
                        href={`tel:${client.primary_contact_phone}`}
                        className="mt-1 block text-sm text-primary-600 hover:underline"
                      >
                        {client.primary_contact_phone}
                      </a>
                    )}
                    {client.primary_contact_email && (
                      <a
                        href={`mailto:${client.primary_contact_email}`}
                        className="mt-1 block text-sm text-primary-600 hover:underline"
                      >
                        {client.primary_contact_email}
                      </a>
                    )}
                  </TableCell>

                  {/* Status */}
                  <TableCell className="px-6 py-4">
                    <Badge size="sm" color={getStatusBadgeColor(client.status)}>
                      {client.status}
                    </Badge>
                  </TableCell>

                  {/* Created */}
                  <TableCell className="px-6 py-4 text-gray-700 dark:text-gray-300">
                    {formatDate(client.created_at)}
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="px-6 py-4 text-right">
                    <div
                      className="relative inline-block text-left"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDropdown(client.id);
                        }}
                      >
                        <MoreHorizontal className="w-5 h-5 text-gray-500 dark:text-gray-200" />
                      </button>
                      <Dropdown
                        isOpen={isDropdownOpen}
                        onClose={closeDropdown}
                        className="absolute right-0 z-10 mt-2 w-48 bg-white rounded-md shadow-lg dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                      >
                        <DropdownItem
                          onItemClick={() => {
                             navigate(`/clients/view?id=${client.id}`);
                            closeDropdown();
                          }}
                          className="flex w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 rounded-md"
                        >
                          View
                        </DropdownItem>
                        <DropdownItem
                          onItemClick={() => {
                            navigate(`/clients/edit?id=${client.id}`);
                            closeDropdown();
                          }}
                          className="flex w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 rounded-md"
                        >
                          Update
                        </DropdownItem>
                        <DropdownItem
                         onItemClick={() => handleDeleteClick(client)}
                          className="flex w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:text-red-400 dark:hover:bg-gray-700 rounded-md"
                        >
                          Delete
                        </DropdownItem>
                      </Dropdown>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {/* Pagination loading */}
        {status === "loading" && clients.length > 0 && (
          <div className="flex justify-center py-6">
            <LoadingSpinner size="md" />
          </div>
        )}

        {/* Load more */}
        {pagination.hasMore && (
          <div className="flex justify-center p-6 border-t border-gray-100 dark:border-gray-700">
            <Button
              onClick={handleLoadMore}
              variant="outline"
              disabled={status === "loading"}
              className="flex items-center gap-2"
            >
              {status === "loading" ? "Loading..." : "Load More"}
              {!status.includes("loading") && <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        )}
      </div>
    </div>
    </>
 
  );
}
