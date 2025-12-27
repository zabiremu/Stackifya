import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
  fetchSinglePostJob,
  resetStatus,
} from "../../redux/features/job/slice";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import Label from "../../components/form/Label";
import LoadingSpinner from "../../components/ui/loader/spinner";
import ErrorContainer from "../../components/ui/errorBox/errorContainer";
import { ChevronLeftIcon } from "../../icons";

const ViewJob: React.FC = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { currentJob, loading, error } = useAppSelector((state) => state.job);

  useEffect(() => {
    if (id) dispatch(fetchSinglePostJob(id));
    return () => {
      dispatch(resetStatus());
    };
  }, [dispatch, id]);

  const getImageUrl = (path?: string) =>
    !path
      ? ""
      : path.startsWith("http")
      ? path
      : `http://127.0.0.1:8000/storage/${path}`;

  if (loading) {
    return (
      <div className="flex justify-center mt-10">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  if (error) return <ErrorContainer error={error} />;
  if (!currentJob) return null;

  const job = currentJob;
  const clients = Array.isArray(job.clients) ? job.clients : [];
  const candidates = Array.isArray(job.candidates) ? job.candidates : [];

  return (
    <div>
      <PageMeta title={`${job.title}`} description={job.description} />
      <PageBreadcrumb pageTitle={`View Job — ${job.title}`} />
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="size-5" />
        Back to List
      </button>

      <div className="grid mt-4 grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Job Details */}
        <ComponentCard title="Job Details">
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <p>{job.title}</p>
            </div>
            <div>
              <Label>Description</Label>
              <p>{job.description}</p>
            </div>
            <div>
              <Label>Requirements</Label>
              <p>{job.requirements}</p>
            </div>
            <div>
              <Label>Responsibilities</Label>
              <p>{job.responsibilities}</p>
            </div>
            <div>
              <Label>Job Type</Label>
              <p>{(job.job_type || "").replace(/_/g, " ")}</p>
            </div>
            <div>
              <Label>Location</Label>
              <p>{job.location}</p>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={!!job.is_remote}
                readOnly
                className="mr-2"
              />
              <span>Remote</span>
            </div>
          </div>
        </ComponentCard>

        {/* Team & Publishing */}
        <ComponentCard title="Team & Publishing">
          <div className="space-y-4">
            <div>
              <Label>Status</Label>
              <p>{job.status}</p>
            </div>
            <div>
              <Label>Application Deadline</Label>
              <p>{job.application_deadline}</p>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={!!job.posted_to_facebook}
                readOnly
                className="mr-2"
              />
              <span>Posted to Facebook</span>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={!!job.posted_to_trademe}
                readOnly
                className="mr-2"
              />
              <span>Posted to TradeMe</span>
            </div>
          </div>

          {job.facebook_image && (
            <div className="mt-4 overflow-hidden rounded-lg">
              <img
                src={getImageUrl(job.facebook_image || undefined)}
                alt={job.title}
                className="w-full h-48 object-cover"
              />
            </div>
          )}
        </ComponentCard>

        {/* Salary Details */}
        <ComponentCard title="Salary Details">
          <div className="space-y-4">
            <div>
              <Label>Salary Min</Label>
              <p>{job.salary_min}</p>
            </div>
            <div>
              <Label>Salary Max</Label>
              <p>{job.salary_max}</p>
            </div>
            <div>
              <Label>Currency</Label>
              <p>{job.salary_currency}</p>
            </div>
            <div>
              <Label>Salary Type</Label>
              <p>{job.salary_type}</p>
            </div>
          </div>
        </ComponentCard>

        {/* Candidate Requirements */}
        <ComponentCard title="Candidate Requirements">
          <div className="space-y-4">
            <div>
              <Label>Experience Level</Label>
              <p>{job.experience_level}</p>
            </div>
            <div>
              <Label>Education Level</Label>
              <p>{job.education_level}</p>
            </div>
          </div>
        </ComponentCard>

        {/* Assigned Clients */}
        <ComponentCard title={`Assigned Clients (${clients.length})`}>
          {clients.length ? (
            <div className="flex flex-wrap gap-2">
              {clients.map((c: any) => (
                <span
                  key={c.id}
                  className="bg-gray-100 dark:bg-dark-700 px-2 py-1 rounded text-sm"
                  title={c.company_name}
                >
                  {c.company_name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No clients assigned.</p>
          )}
        </ComponentCard>

        {/* Assigned Candidates */}
        <ComponentCard title={`Assigned Candidates (${candidates.length})`}>
          {candidates.length ? (
            <div className="flex flex-wrap gap-2">
              {candidates.map((cand: any) => {
                const label =
                  cand.full_name ||
                  cand.name ||
                  cand.email ||
                  `Candidate #${cand.id}`;
                return (
                  <span
                    key={cand.id}
                    className="bg-gray-100 dark:bg-dark-700 px-2 py-1 rounded text-sm"
                    title={label}
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No candidates assigned.</p>
          )}
        </ComponentCard>
      </div>
    </div>
  );
};

export default ViewJob;
