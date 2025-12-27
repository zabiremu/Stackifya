import { Link } from "react-router-dom";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";

type Tone = "blue" | "green" | "purple" | "amber" | "rose" | "teal";

type Card = {
  title: string;
  description?: string;
  to: string;
  icon: React.ReactNode;
  tone: Tone;
};

const toneClasses: Record<Tone, { wrap: string; icon: string; pill: string }> = {
  blue: {
    wrap: "bg-blue-50 dark:bg-blue-500/10",
    icon: "text-blue-700 dark:text-blue-300",
    pill: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
  },
  green: {
    wrap: "bg-green-50 dark:bg-green-500/10",
    icon: "text-green-700 dark:text-green-300",
    pill: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300",
  },
  purple: {
    wrap: "bg-purple-50 dark:bg-purple-500/10",
    icon: "text-purple-700 dark:text-purple-300",
    pill: "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300",
  },
  amber: {
    wrap: "bg-amber-50 dark:bg-amber-500/10",
    icon: "text-amber-700 dark:text-amber-300",
    pill: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  },
  rose: {
    wrap: "bg-rose-50 dark:bg-rose-500/10",
    icon: "text-rose-700 dark:text-rose-300",
    pill: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
  },
  teal: {
    wrap: "bg-teal-50 dark:bg-teal-500/10",
    icon: "text-teal-700 dark:text-teal-300",
    pill: "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300",
  },
};

const cards: Card[] = [
  {
    title: "All Candidates",
    description: "View and search candidates",
    to: "/candidates",
    tone: "blue",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
        <path d="M16.5 6.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
        <path
          fillRule="evenodd"
          d="M3 20.25a8.25 8.25 0 0 1 18 0 .75.75 0 0 1-.75.75H3.75A.75.75 0 0 1 3 20.25Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    title: "Add Candidate",
    description: "Create a new candidate",
    to: "/candidates/add",
    tone: "green",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
        <path
          fillRule="evenodd"
          d="M12 2.25a.75.75 0 0 1 .75.75v8.25H21a.75.75 0 0 1 0 1.5h-8.25V21a.75.75 0 0 1-1.5 0v-8.25H3a.75.75 0 0 1 0-1.5h8.25V3a.75.75 0 0 1 .75-.75Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    title: "Profiles",
    description: "View submitted profiles",
    to: "/new-candidate-profile/all-submission",
    tone: "purple",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
        <path
          fillRule="evenodd"
          d="M6.75 2.25A2.25 2.25 0 0 0 4.5 4.5v15A2.25 2.25 0 0 0 6.75 21.75h10.5A2.25 2.25 0 0 0 19.5 19.5v-9.75a.75.75 0 0 0-.22-.53l-4.72-4.72a.75.75 0 0 0-.53-.22H6.75Zm7.5 2.56 2.94 2.94h-2.19a.75.75 0 0 1-.75-.75V4.81Z"
          clipRule="evenodd"
        />
        <path d="M7.5 12a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 12Zm0 3a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 15Z" />
      </svg>
    ),
  },
  {
    title: "Add New Profile",
    description: "Create a new profile form",
    to: "/new-candidate-profile/create",
    tone: "teal",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
        <path d="M5.25 3A2.25 2.25 0 0 0 3 5.25v13.5A2.25 2.25 0 0 0 5.25 21h7.5a.75.75 0 0 0 0-1.5h-7.5a.75.75 0 0 1-.75-.75V5.25a.75.75 0 0 1 .75-.75h9a.75.75 0 0 1 .75.75V12a.75.75 0 0 0 1.5 0V5.25A2.25 2.25 0 0 0 14.25 3h-9Z" />
        <path
          fillRule="evenodd"
          d="M18 13.5a.75.75 0 0 1 .75.75V16.5H21a.75.75 0 0 1 0 1.5h-2.25v2.25a.75.75 0 0 1-1.5 0V18H15a.75.75 0 0 1 0-1.5h2.25v-2.25a.75.75 0 0 1 .75-.75Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    title: "Contracts",
    description: "View submitted contracts",
    to: "/form/all-submission",
    tone: "amber",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
        <path d="M6.75 2.25A2.25 2.25 0 0 0 4.5 4.5v15A2.25 2.25 0 0 0 6.75 21.75h10.5A2.25 2.25 0 0 0 19.5 19.5v-15A2.25 2.25 0 0 0 17.25 2.25H6.75Z" />
        <path d="M7.5 7.5a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 7.5ZM7.5 10.5a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 10.5ZM7.5 13.5a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 7.5 13.5Z" />
      </svg>
    ),
  },
  {
    title: "Add New Contract",
    description: "Create a new contract form",
    to: "/form/create",
    tone: "rose",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
        <path d="M6.75 2.25A2.25 2.25 0 0 0 4.5 4.5v15A2.25 2.25 0 0 0 6.75 21.75h6.75a.75.75 0 0 0 0-1.5H6.75a.75.75 0 0 1-.75-.75V4.5a.75.75 0 0 1 .75-.75h10.5a.75.75 0 0 1 .75.75V12a.75.75 0 0 0 1.5 0V4.5a2.25 2.25 0 0 0-2.25-2.25H6.75Z" />
        <path
          fillRule="evenodd"
          d="M18 13.5a.75.75 0 0 1 .75.75V16.5H21a.75.75 0 0 1 0 1.5h-2.25v2.25a.75.75 0 0 1-1.5 0V18H15a.75.75 0 0 1 0-1.5h2.25v-2.25a.75.75 0 0 1 .75-.75Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
];

export default function CandidatesDashboard() {
  return (
    <>
      <PageMeta title="Candidates | Driver Recruitment NZ" description="Driver Recruitment NZ" />
      <PageBreadcrumb pageTitle="Candidates" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 md:gap-6">
        {cards.map((c) => {
          const tone = toneClasses[c.tone];

          return (
            <Link
              key={c.title}
              to={c.to}
              className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:shadow-md dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone.wrap} ${tone.icon}`}
                >
                  {c.icon}
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {c.title}
                    </h3>
                    <span className={`rounded-lg px-3 py-1 text-sm font-medium ${tone.pill}`}>
                      Open →
                    </span>
                  </div>

                  {c.description && (
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {c.description}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
