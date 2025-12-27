import PageMeta from '../../components/common/PageMeta'
import PageBreadcrumb from '../../components/common/PageBreadCrumb'
import { useEffect, useState } from 'react'
import ComponentCard from '../../components/common/ComponentCard'
import Label from '../../components/form/Label'
import { useAppDispatch, useAppSelector } from '../../redux/hooks'
import { useNavigate, useSearchParams } from 'react-router'

import LoadingSpinner from '../../components/ui/loader/spinner'
import { fetchSingleClient, resetStatus } from '../../redux/features/client/slice'
import { formatDate } from '@fullcalendar/core/index.js'
import { ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon } from '../../icons'

const ViewClient = () => {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id')
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [openJobId, setOpenJobId] = useState<number | null>(null);
  const { currentClient, status, error } = useAppSelector((s) => s.client)

  useEffect(() => {
    if (id) {
      dispatch(fetchSingleClient(Number(id)))
    }
  }, [id, dispatch])

  useEffect(() => {
    dispatch(resetStatus())
  }, [dispatch])

  const formatSalary = (job: any) => {
    if (!job.salary_min && !job.salary_max) return 'Not specified';

    const min = job.salary_min ? `$${job.salary_min}` : '';
    const max = job.salary_max ? `$${job.salary_max}` : '';
    const type = job.salary_type ? `/${job.salary_type}` : '';
    const currency = job.salary_currency ? ` ${job.salary_currency}` : '';

    if (min && max) return `${min} - ${max}${currency}${type}`;
    return `${min || max}${currency}${type}`;
  };

  const formatSize = (bytes?: number) => {
    if (!bytes || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / Math.pow(1024, i);
    return `${value.toFixed(2)} ${units[i]}`;
  };

  const isImage = (mime?: string) => !!mime && mime.startsWith('image/');

  if (status === 'loading') {
    return <LoadingSpinner size="lg" />
  }

  if (error || !currentClient) {
    return (
      <div className="p-4 text-center text-red-500">
        {error || 'Client not found'}
        <button
          onClick={() => navigate(-1)}
          className="ml-4 px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600"
        >
          Go Back
        </button>
      </div>
    )
  }

  const InfoDisplay = ({ label, value }: { label: string; value?: string | number | null }) => (
    <div className="space-y-1">
      <Label className="text-sm font-semibold text-gray-600 dark:text-gray-300">{label}</Label>
      <div className="p-3  border border-gray-200 dark:border-dark-500 rounded-md text-gray-800 dark:text-gray-100 min-h-[44px]">
        {value || 'N/A'}
      </div>
    </div>
  )

  return (
    <div>
      <PageMeta title="View Client" description="Driver Recruitment NZ" />
      <PageBreadcrumb pageTitle="View Client" />

      <div className="flex flex-col sm:flex-row justify-between gap-4 mt-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5" />
          Back to List
        </button>
        <button
          onClick={() => navigate(`/clients/edit?id=${id}`)}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 transition-all duration-200 rounded-lg shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-orange-400"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
            />
          </svg>
          Edit Client
        </button>

      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 xl:gap-12 mt-6">
        {/* Left Column */}
        <div className="space-y-6">
          <ComponentCard title="Company Information">
            <div className="space-y-4">
              <InfoDisplay label="Company Name" value={currentClient.company_name} />

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={currentClient.include_in_roster === 1}
                  readOnly
                  className="form-checkbox text-brand-500"
                />
                <Label className="text-sm text-gray-600 dark:text-gray-300">Include in Roster</Label>
              </div>

              <div className="space-y-1">
                <Label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Industry</Label>
                <div className="flex flex-wrap gap-2 p-3 border border-gray-200 dark:border-dark-500 rounded-md min-h-[44px]">
                  {currentClient.industry && currentClient.industry.length > 0 ? (
                    currentClient.industry.map((industry: { id: number; name: string }) => (
                      <span
                        key={industry.id}
                        className="inline-block rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-800 dark:bg-gray-800 dark:text-white"
                      >
                        {industry.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 dark:text-gray-400 text-sm">N/A</span>
                  )}
                </div>
              </div>
              <InfoDisplay label="Status" value={currentClient.status} />
              <InfoDisplay label="Address" value={currentClient.primary_contact_address} />
              <InfoDisplay label="Website" value={currentClient.website} />
            </div>
          </ComponentCard>

          {/* <ComponentCard title="Classification">
            <div className="space-y-4">
             <div className="space-y-1">
                  <Label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Roles</Label>
                  <div className="flex flex-wrap gap-2 p-3 border border-gray-200 dark:border-dark-500 rounded-md min-h-[44px]">
                    {currentClient.roles && currentClient.roles.length > 0 ? (
                      currentClient.roles.map((role: { id: number; name: string }) => (
                        <span
                          key={role.id}
                          className="inline-block rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-800 dark:bg-gray-800 dark:text-white"
                        >
                          {role.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-500 dark:text-gray-400 text-sm">N/A</span>
                    )}
                  </div>
                </div>
              <InfoDisplay label="Class" value={currentClient.class} />

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={currentClient.active_rolls === '1'}
                  readOnly
                  className="form-checkbox text-brand-500"
                />
                <Label className="text-sm text-gray-600 dark:text-gray-300">Active Rolls</Label>
              </div>
            </div>
          </ComponentCard> */}

          <ComponentCard title="Contact Tracking">
            <div className="space-y-4">
              <InfoDisplay
                label="Last Contacted"
                value={currentClient.last_contacted ? formatDate(currentClient.last_contacted) : 'N/A'}
              />
              <InfoDisplay
                label="Next Contact Date"
                value={currentClient.next_contact_date ? formatDate(currentClient.next_contact_date) : 'N/A'}
              />
              <InfoDisplay label="Notes" value={currentClient.notes} />
            </div>
          </ComponentCard>

          {currentClient?.jobs && currentClient.jobs.length > 0 && (
            <ComponentCard title="Candidate Assigned To Job">
              <div className="space-y-4">
                {currentClient.jobs.map((job: any, jobIndex: number) => (
                  <div
                    key={`job-${jobIndex}-${job?.id}`}
                    className="p-4 border rounded-md bg-white dark:bg-dark-800 dark:border-gray-700 shadow-sm"
                  >
                    {/* Job Title + Status */}
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg text-gray-800 dark:text-white">
                        {job?.title || 'Untitled Job'}
                      </h3>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-semibold ${job.status === 'active'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                          : job.status === 'closed'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                            : 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                          }`}
                      >
                        {job?.status || 'Unknown'}
                      </span>
                    </div>

                    {/* Candidate List */}
                    {job?.candidates && job.candidates.length > 0 ? (
                      <ul className="space-y-3">
                        {job.candidates.map((candidate: any, candIndex: number) => (
                          <li
                            key={`candidate-${candIndex}`}
                            className="flex items-center gap-4 px-3 py-2 bg-gray-50 dark:bg-dark-700 rounded-md shadow-sm"
                          >
                            {/* Profile Image */}
                            <div className="w-12 h-12 flex-shrink-0 rounded-full overflow-hidden bg-gray-200 border dark:border-gray-600">
                              {candidate.candidate_image ? (
                                <img
                                  src={`${BACKEND_URL}/storage/${candidate.candidate_image}`}
                                  alt={candidate.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">
                                  N/A
                                </div>
                              )}
                            </div>

                            {/* Name + Email */}
                            <div className="flex flex-col">
                              <span
                                className="font-medium text-sm text-gray-900 dark:text-gray-100 cursor-pointer hover:underline"
                                onClick={() => navigate(`/candidates/view?id=${candidate.id}`)}
                              >
                                {candidate?.name || 'Unnamed Candidate'}
                              </span>
                              <span className="text-xs text-gray-600 dark:text-gray-400">
                                {candidate?.email || 'No email provided'}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500 italic">No candidates assigned</p>
                    )}
                  </div>
                ))}
              </div>
            </ComponentCard>
          )}

          <ComponentCard title="Documents">
            <div className="space-y-3">
              {/* @ts-ignore */}
              {currentClient?.documents && currentClient.documents.length > 0 ? (
                (currentClient as any).documents.map((doc: any) => (
                  <a
                    key={doc.id}
                    href={`${BACKEND_URL}/storage/${doc.file_path}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 p-2 border border-gray-200 dark:border-dark-500 rounded-md hover:bg-gray-50"
                  >
                    {isImage(doc.file_type) ? (
                      <img
                        src={`${BACKEND_URL}/storage/${doc.file_path}`}
                        alt={doc.original_name}
                        className="w-12 h-12 object-cover rounded"
                      />
                    ) : (
                      <span className="inline-block w-12 h-12 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xs text-gray-600 dark:text-gray-300">
                        File
                      </span>
                    )}
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800 dark:text-gray-100">
                        {doc.original_name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {doc.file_type} • {formatSize(doc.file_size)}
                      </div>
                    </div>
                  </a>
                ))
              ) : (
                <div className="text-sm text-gray-500 dark:text-gray-400">No documents</div>
              )}
            </div>
          </ComponentCard>


        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <ComponentCard title="Primary Contact">
            <div className="space-y-4">
              <InfoDisplay label="position" value={currentClient.primary_contact_area} />
              <InfoDisplay label="Name" value={currentClient.primary_contact_name} />
              <InfoDisplay label="Title" value={currentClient.primary_contact_title} />
              <InfoDisplay label="Phone" value={currentClient.primary_contact_phone} />
              <InfoDisplay label="Email" value={currentClient.primary_contact_email} />

            </div>
          </ComponentCard>

          <ComponentCard title="Secondary Contact">
            <div className="space-y-4">
              <InfoDisplay label="position" value={currentClient.secondary_contact_area} />
              <InfoDisplay label="Name" value={currentClient.secondary_contact_name} />
              <InfoDisplay label="Title" value={currentClient.secondary_contact_title} />
              <InfoDisplay label="Phone" value={currentClient.secondary_contact_phone} />
              <InfoDisplay label="Email" value={currentClient.secondary_contact_email} />
              {/* <InfoDisplay label="Address" value={currentClient.secondary_contact_address} /> */}
            </div>
          </ComponentCard>

          {/* <ComponentCard title="Metadata">
            <div className="space-y-4">
              <InfoDisplay label="Item Type" value={currentClient.item_type} />
              <InfoDisplay label="Path" value={currentClient.path} />
            </div>
          </ComponentCard> */}



          <ComponentCard title="Associated Jobs">
            {currentClient.jobs && currentClient.jobs.length > 0 ? (
              <div className="space-y-4">
                {currentClient.jobs.map((job) => {
                  const isOpen = openJobId === job.id;

                  return (
                    <div
                      key={job.id}
                      className="border rounded-lg transition-shadow"
                    >
                      {/* Header */}
                      <button
                        type="button"
                        onClick={() => setOpenJobId(openJobId === job.id ? null : Number(job.id))}
                        className="w-full p-4 flex justify-between items-center hover:bg-gray-50"
                      >
                        <div className="text-left">
                          <h4 className="text-md font-medium text-gray-800">{job.title}</h4>
                          <p className="text-sm text-gray-500 mt-1">{job.location}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {job.status}
                          </span>
                          {isOpen ? (
                            <ChevronUpIcon className="h-4 w-4 text-gray-600" />
                          ) : (
                            <ChevronDownIcon className="h-4 w-4 text-gray-600" />
                          )}
                        </div>
                      </button>

                      {/* Body */}
                      {isOpen && (
                        <div className="px-4 pb-4 pt-2">
                          <div className="grid sm:grid-cols-2 gap-4 mb-4">
                            <div>
                              <InfoDisplay label="Job Type" value={job.job_type} />
                              <InfoDisplay label="Salary" value={formatSalary(job)} />
                              <InfoDisplay label="Experience Level" value={job.experience_level} />
                            </div>
                            <div>
                              <InfoDisplay label="Application Deadline" value={job.application_deadline} />
                              <InfoDisplay label="Education Level" value={job.education_level} />
                              <InfoDisplay label="Remote" value={job.is_remote ? 'Yes' : 'No'} />
                            </div>
                          </div>

                          <div className="mb-4">
                            <h5 className="text-sm font-medium text-gray-700">Description</h5>
                            <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{job.description}</p>
                          </div>

                          <div className="mb-4">
                            <h5 className="text-sm font-medium text-gray-700">Requirements</h5>
                            <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{job.requirements}</p>
                          </div>

                          <div>
                            <h5 className="text-sm font-medium text-gray-700">Responsibilities</h5>
                            <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{job.responsibilities}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-4">
                No associated jobs found
              </div>
            )}
          </ComponentCard>
        </div>
      </div>
    </div>
  )
}

export default ViewClient
