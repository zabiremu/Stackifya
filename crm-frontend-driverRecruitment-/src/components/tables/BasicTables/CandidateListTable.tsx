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
import { Link } from 'react-router-dom';
import { Dropdown } from "../../ui/dropdown/Dropdown";
import { DropdownItem } from "../../ui/dropdown/DropdownItem";
import { useNavigate } from "react-router";
import { Modal } from "../../ui/modal";
import { Candidate } from "../../../types/CandidateInterface";
import { deleteCandidate, fetchCandidates } from "../../../redux/features/candidate/slice";
import CustomTooltip from "../../ui/tooltip/CustomToolTip";
interface DeleteConfirmationContentProps {
  candidateName: string;
  onCancel: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

interface CandidateListTableProps {
  searchTerm: string;
  roleFilter?: string;
  classFilter?: string;
  industryFilter?: string;
  availabilityFilter?: string;
  areaFilter?: string;
  rosterFilter?: string
}

export default function CandidateListTable({ searchTerm, roleFilter, classFilter, industryFilter, rosterFilter, availabilityFilter, areaFilter }: CandidateListTableProps) {
  const dispatch = useAppDispatch();
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';
  const { candidates, status, error, pagination } = useAppSelector((s) => s.candidate);
  const [previousFilters, setPreviousFilters] = useState("");
  const navigate = useNavigate();
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      const current = JSON.stringify({ searchTerm, roleFilter, classFilter, industryFilter, rosterFilter, availabilityFilter, areaFilter });
      if (current !== previousFilters) {
        dispatch(fetchCandidates({
          search: searchTerm,
          filters: {
            role: roleFilter,
            class: classFilter,
            industry: industryFilter,
            availability: availabilityFilter,
            area: areaFilter,
            include_in_roster: rosterFilter,
          }
        }));
        setPreviousFilters(current);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, roleFilter, classFilter, industryFilter, dispatch, rosterFilter, availabilityFilter, areaFilter]);



  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-NZ", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const handleLoadMore = () =>
    pagination.nextCursor &&
    dispatch(fetchCandidates({ cursor: pagination.nextCursor }));

  const toggleDropdown = (id: number) => {
    setOpenDropdownId((prev) => (prev === id ? null : id));
  };

  const closeDropdown = () => setOpenDropdownId(null);

  const handleDeleteClick = (candidate: Candidate) => {
    setCandidateToDelete({
      id: candidate.id,
      name: candidate.name || ''
    });
    setDeleteModalOpen(true);
    closeDropdown();
  };

  const handleConfirmDelete = async () => {
    if (!candidateToDelete) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteCandidate(candidateToDelete.id)).unwrap();
      dispatch(fetchCandidates({}));
      setDeleteModalOpen(false);
    } catch (error) {
      console.error("Failed to delete candidate:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
    setCandidateToDelete(null);
  };

  const DeleteConfirmationContent = ({
    candidateName,
    onCancel,
    onConfirm,
    isDeleting = false,
  }: DeleteConfirmationContentProps) => (
    <div className="p-6 max-w-md w-full">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Confirm Deletion
      </h3>
      <p className="text-gray-600 dark:text-gray-300 mb-6">
        Are you sure you want to delete{" "}
        <span className="font-semibold text-red-600 dark:text-red-400">
          {candidateName}
        </span>
        ? This action cannot be undone.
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

  if (status === "loading" && candidates.length === 0) {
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

const renderTooltipContent = (candidate: any) => {
  const jobs = candidate?.jobs;

  if (!jobs || jobs.length === 0) {
    return (
      <div className="w-72 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-500 dark:text-gray-400">No job assigned</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map((job: any) => (
        <div
          key={job.id}
          className="w-72 p-4 rounded-lg shadow-lg "
        >
          <h4 className="text-sm font-semibold mb-3">Assigned Job</h4>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Title:</span>
              <span className="font-medium">{job.title}</span>
            </div>

            <div className="flex justify-between">
              <span>Type:</span>
              <span className="font-medium">{job.job_type}</span>
            </div>

            <div className="flex justify-between">
              <span>Location:</span>
              <span className="font-medium">{job.location}</span>
            </div>

            <div className="flex justify-between">
              <span>Deadline:</span>
              <span className="font-medium">
                {job.application_deadline
                  ? new Date(job.application_deadline).toLocaleDateString("en-NZ", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "N/A"}
              </span>
            </div>
          </div>
          <div className="border border-gray-200 dark:border-gray-700 mt-2"></div>
        </div>
      ))}
    </div>
  );
};

  if (candidates.length === 0) {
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
          No candidates found
        </p>
        <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm max-w-md">
          Try adjusting your search or add a new candidate to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl overflow-hidden">
      <Modal
        isOpen={deleteModalOpen}
        onClose={handleCancelDelete}
        className="max-w-md"
      >
        <DeleteConfirmationContent
          candidateName={candidateToDelete?.name || ""}
          onCancel={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          isDeleting={isDeleting}
        />
      </Modal>

      <div className="overflow-x-auto">
        <Table className="min-w-full">
          <TableHeader className="bg-gray-50 dark:bg-gray-700">
            <TableRow>
              {["Name", "Roles", "Industry", "Contact", "Availability", "Candidate Status", "Available From"].map(
                (label) => (
                  <TableCell
                    key={label}
                    isHeader
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide"
                  >
                    {label}
                  </TableCell>
                )
              )}
            </TableRow>
          </TableHeader>

          <TableBody>
            {candidates.map((candidate, idx) => {
              const isDropdownOpen = openDropdownId === candidate.id;
              const industries = Array.isArray(candidate.industry)
                ? candidate.industry.map((i: { name: string }) => i.name).join(", ")
                : "N/A";
              const roles = candidate.roles?.map(r => r.name).join(", ") || "N/A";


              return (
                <TableRow
                  key={candidate.id}
                  className={`${idx % 2 === 0 ? "bg-white dark:bg-gray-800" : "bg-gray-50 dark:bg-gray-700"
                    } hover:bg-gray-100 dark:hover:bg-gray-600`}
                >
                  {/* Name + Industry */}
                  <TableCell className="px-6 py-4" >
                    <CustomTooltip
                      content={renderTooltipContent(candidate)}
                      placement="right"
                      offset={12}
                    >
                      <div className="flex items-center gap-3">
                        {candidate.candidate_image && (
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100">
                            <img
                              src={`${BACKEND_URL}/storage/${candidate.candidate_image}`}
                              alt={candidate.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="">
                          <Link to={`/candidates/view?id=${candidate.id}`} className="font-medium text-gray-900 dark:text-gray-100 hover:underline">
                            {candidate.name}
                          </Link>
                          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {candidate.include_in_roster ? "In Roster" : "Not in Roster"}
                          </p>
                        </div>
                      </div>
                    </CustomTooltip>
                  </TableCell>

                  {/* Roles */}
                  <TableCell className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                    {roles.split(",").map((role, idx) => (
                      <>
                        <div className="m-[2px]">
                          <Badge key={idx} color="dark" size="sm">
                            {role.trim()}
                          </Badge>
                        </div>
                        {idx !== roles.split(",").length - 1}
                      </>
                    ))}
                  </TableCell>

                  {/* Industries */}
                  <TableCell className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                    {industries.split(",").map((industry, idx) => (
                      <>
                        <div className="m-[2px]">
                          <Badge key={idx} color="dark" size="sm" >
                            {industry.trim()}
                          </Badge>
                        </div>

                        {idx !== industries.split(",").length - 1}
                      </>
                    ))}
                  </TableCell>
                  {/* Contact */}
                  <TableCell className="px-6 py-4 text-sm">
                    {candidate.phone ? (
                      <a href={`tel:${candidate.phone}`} className="block text-primary-600 hover:underline">
                        {candidate.phone}
                      </a>
                    ) : "N/A"}
                    {candidate.email && (
                      <a href={`mailto:${candidate.email}`} className="block text-primary-600 hover:underline mt-1">
                        {candidate.email}
                      </a>
                    )}
                  </TableCell>

                  {/* Availability */}
                  <TableCell className="px-6 py-4">
                    <Badge size="sm">{candidate.availability || "N/A"}</Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                    {candidate.include_in_roster}
                  </TableCell>
                  {/* Available From */}
                  <TableCell className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                    {candidate.available_from ? formatDate(candidate.available_from) : "Not specified"}
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="px-6 py-4 text-right">
                    <div className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDropdown(candidate.id);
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
                            navigate(`/candidates/view?id=${candidate.id}`);
                            closeDropdown();
                          }}
                        >
                          View
                        </DropdownItem>
                        {/* <DropdownItem
                          onItemClick={() => {
                            navigate(`/profile-form/view-submission/${candidate.profile_submission_id}`);
                            closeDropdown();
                          }}
                        >
                         Profile View
                        </DropdownItem> */}
                           {/* <DropdownItem
                          onItemClick={() => {
                            navigate(`/form/get-all-submission/${candidate.profile_submission_id}`);
                            closeDropdown();
                          }}
                        >
                         Client View
                        </DropdownItem> */}
                        <DropdownItem
                          onItemClick={() => {
                            navigate(`/candidates/edit?id=${candidate.id}`);
                            closeDropdown();
                          }}
                        >
                          Edit
                        </DropdownItem>
                        <DropdownItem
                          onItemClick={() => handleDeleteClick(candidate)}
                          className="text-red-600 dark:text-red-400"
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

        {/* Pagination & Load More */}
        {pagination.hasMore && (
          <div className="flex justify-center p-6 border-t border-gray-100 dark:border-gray-700">
            <Button
              onClick={handleLoadMore}
              variant="outline"
              disabled={status === "loading"}
              className="flex items-center gap-2"
            >
              {status === "loading" ? "Loading..." : "Load More"}
              {status !== "loading" && <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
