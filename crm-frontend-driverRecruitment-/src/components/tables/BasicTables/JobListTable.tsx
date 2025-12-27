import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { fetchJobs, deleteJobPost, applyJobAction } from "../../../redux/features/job/slice";
import LoadingSpinner from "../../ui/loader/spinner";
import ErrorContainer from "../../ui/errorBox/errorContainer";
import Button from "../../ui/button/Button";
import { ChevronDown, MoreHorizontal } from "react-feather";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "../../ui/table";
import Badge from "../../ui/badge/Badge";
import { Dropdown } from "../../ui/dropdown/Dropdown";
import { DropdownItem } from "../../ui/dropdown/DropdownItem";
import { Modal } from "../../ui/modal";
import CustomTooltip from "../../ui/tooltip/CustomToolTip";

interface DeleteConfirmationContentProps {
  clientName: string;
  onCancel: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

interface JobListTableProps {
  filter: string;
  statusFilter?: "exclude_closed" | "only_closed";
}

const JobListTable: React.FC<JobListTableProps> = ({ filter, statusFilter }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { jobs, loading, fetchError, pagination } = useAppSelector(
    (state) => state.job
  );

  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const [isDeleting, setIsDeleting] = useState(false);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionJob, setActionJob] = useState<any | null>(null);
  const [selectedAction, setSelectedAction] = useState<"repost" | "completed">("repost");

  // debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      const filtersParam = statusFilter === "exclude_closed"
        ? { exclude_status: "closed" }
        : statusFilter === "only_closed"
          ? { status: "closed" }
          : undefined;
      dispatch(fetchJobs({ search: filter, filters: filtersParam }));
    }, 500);
    return () => clearTimeout(timer);
  }, [dispatch, filter, statusFilter]);

  const handleLoadMore = () => {
    if (pagination.nextCursor) {
      const filtersParam = statusFilter === "exclude_closed"
        ? { exclude_status: "closed" }
        : statusFilter === "only_closed"
          ? { status: "closed" }
          : undefined;
      dispatch(fetchJobs({ cursor: pagination.nextCursor, filters: filtersParam }));
    }
  };

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [jobToDelete, setJobToDelete] = useState<{
    id: number;
    title: string;
  } | null>(null);

  const handleDeleteClick = (job: { id: number; title: string }) => {
    setJobToDelete({ id: job.id, title: job.title });
    setDeleteModalOpen(true);
    closeDropdown();
  };
  const toggleDropdown = (id: string) => {
    setOpenDropdownId((prev) => (prev === id ? null : id));
  };
  const closeDropdown = () => {
    setOpenDropdownId(null);
  };

  const renderTooltipContent = (job: any) => (
    <div className="w-64">
      <div className="mb-2">
        <h4 className="font-semibold text-xs mb-1">Clients</h4>
        {job.clients?.length ? (
          <ul className="text-xs space-y-0.5">
            {job.clients.map((c: any) => (
              <li key={c.id}>{c.company_name}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-300">No clients assigned</p>
        )}
      </div>
      <div>
        <h4 className="font-semibold text-xs mb-1">Candidates</h4>
        {job.candidates?.length ? (
          <ul className="text-xs space-y-0.5">
            {job.candidates.map((cand: any) => (
              <li key={cand.id}>{cand.full_name || cand.name}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-300">No candidates assigned</p>
        )}
      </div>
    </div>
  );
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
          <span className="font-semibold text-red-600 dark:text-red-400">
            {clientName}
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
  };

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;

    setIsDeleting(true);
    try {
      await dispatch(deleteJobPost(jobToDelete.id)).unwrap();
      // Optionally show a success toast here
      dispatch(fetchJobs({})); // Refresh the list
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
    setJobToDelete(null);
  };

  const openActionModal = (job: any) => {
    setActionJob(job);
    setSelectedAction("repost");
    setActionModalOpen(true);
    closeDropdown();
  };

  const closeActionModal = () => {
    setActionModalOpen(false);
    setActionJob(null);
  };


  // const handleConfirmAction = async () => {
  //   if (!actionJob) return;
  //   try {
  //     await dispatch(applyJobAction({ id: actionJob.id, action: selectedAction })).unwrap();
  //     await dispatch(fetchJobs({}));
  //     closeActionModal();
  //   } catch (e) {
  //     console.error(e);
  //   }
  // };

  const handleConfirmAction = async () => {
    if (!actionJob) return;
    if (selectedAction === "repost") {
      navigate("/jobs/add", { state: { prefillJob: actionJob } });
      closeActionModal();
      return;
    }
    try {
      await dispatch(applyJobAction({ id: actionJob.id, action: selectedAction })).unwrap();
      await dispatch(fetchJobs({}));
      closeActionModal();
    } catch (e) { }
  };

  if (fetchError) return <ErrorContainer error={fetchError} />;
  if (loading && jobs.length === 0) return <LoadingSpinner />;
  const displayJobs = statusFilter === "exclude_closed"
    ? jobs.filter((j) => j.status !== "closed")
    : statusFilter === "only_closed"
      ? jobs.filter((j) => j.status === "closed")
      : jobs;
  if (displayJobs.length === 0) {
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
          No Jobs found
        </p>
        <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm max-w-md">
          Try adjusting your search or add a new job to get started.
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
          clientName={jobToDelete?.title || ""}
          onCancel={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          isDeleting={isDeleting}
        />
      </Modal>
      <Modal isOpen={actionModalOpen} onClose={closeActionModal} className="max-w-md">
        <div className="p-6 max-w-md w-full">
          <h3 className="text-lg font-semibold mb-4">Select Status</h3>
          <div className="mb-4">
            <label className="block text-sm mb-2">Completed or Repost</label>
            <select
              className="w-full border rounded-md p-2"
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value as any)}
            >
              <option value="repost">Repost</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={closeActionModal} className="px-4 py-2 rounded-md border">Cancel</button>
            <button onClick={handleConfirmAction} className="px-4 py-2 rounded-md bg-blue-600 text-white">Confirm</button>
          </div>
        </div>
      </Modal>
      <div className="overflow-x-auto pb-6">
        <Table className="min-w-full">
          <TableHeader className="bg-gray-50 dark:bg-gray-700">
            <TableRow>
              {[
                { key: "title", label: "Job Title" },
                { key: "job_type", label: "Type" },
                { key: "location", label: "Location" },
                { key: "status", label: "Status" },
                { key: "post_date", label: "Application Deadline" },
                { key: "actions", label: "" },
              ].map((col) => (
                <TableCell
                  key={col.key}
                  isHeader
                  className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide"
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {displayJobs.map((job, idx) => {
              const idStr = job.id!.toString();
              const isDropdownOpen = openDropdownId === idStr;
              const deadlinePassed = !!job.application_deadline && new Date(job.application_deadline) < new Date();

              return (
                <TableRow
                  key={job.id}
                  className={`${idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100`}
                >
                  <TableCell className="px-6 py-4">
                    <CustomTooltip
                      content={renderTooltipContent(job)}
                      placement="right"
                      offset={12}
                    >
                      <div className="flex gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="size-6"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9.348 14.652a3.75 3.75 0 0 1 0-5.304m5.304 0a3.75 3.75 0 0 1 0 5.304m-7.425 2.121a6.75 6.75 0 0 1 0-9.546m9.546 0a6.75 6.75 0 0 1 0 9.546M5.106 18.894c-3.808-3.807-3.808-9.98 0-13.788m13.788 0c3.808 3.807 3.808 9.98 0 13.788M12 12h.008v.008H12V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                          />
                        </svg>

                        <p
                          className="font-medium text-gray-900 dark:text-gray-100 cursor-pointer hover:underline"
                          onClick={() => {
                            navigate(`/jobs/view?id=${job.id}`);
                          }}
                        >
                          {" "}
                          {job.title}
                        </p>
                      </div>
                    </CustomTooltip>
                  </TableCell>
                  <TableCell className="px-6 py-4">{job.job_type}</TableCell>
                  <TableCell className="px-6 py-4">{job.location}</TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge size="sm">{job.status}</Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    {(() => {
                      const d = job.application_deadline;
                      if (!d) return '';
                      const s = typeof d === 'string' ? d : String(d);
                      return s.split('T')[0].split(' ')[0];
                    })()}
                  </TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <div
                      className="relative inline-block text-left"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {deadlinePassed && job.status !== "closed" && (
                        <button
                          className="mr-2 px-2 py-1 text-xs rounded-md bg-blue-600 text-white"
                          onClick={() => openActionModal(job)}
                        >
                          Repost/Complete
                        </button>
                      )}
                      <button
                        className="p-2 rounded-full hover:bg-gray-100"
                        onClick={() => toggleDropdown(idStr)}
                      >
                        <MoreHorizontal className="w-5 h-5 text-gray-500" />
                      </button>

                      <Dropdown
                        isOpen={isDropdownOpen}
                        onClose={closeDropdown}
                        className="absolute right-0 z-10 mt-2 w-48 bg-white rounded-md shadow-lg border"
                      >
                        <DropdownItem
                          onItemClick={() => {
                            navigate(`/jobs/view?id=${job.id}`);
                            closeDropdown();
                          }}
                        >
                          View
                        </DropdownItem>
                        <DropdownItem
                          onItemClick={() => {
                            navigate(`/jobs/edit?id=${job.id}`);
                            closeDropdown();
                          }}
                        >
                          Update
                        </DropdownItem>

                        <DropdownItem
                          onItemClick={() => {
                            if (job.id !== undefined) {
                              handleDeleteClick({
                                id: job.id,
                                title: job.title,
                              });
                            }
                          }}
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

        {pagination.hasMore && (
          <div className="flex justify-center p-6 border-t">
            <Button
              onClick={handleLoadMore}
              variant="outline"
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? "Loading..." : "Load More"}{" "}
              <ChevronDown className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobListTable;
