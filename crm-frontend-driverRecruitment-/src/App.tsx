// src/App.tsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Auth
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import EmailVerificationSuccess from "./pages/AuthPages/EmailVerificationSuccess";
import EmailVerificationError from "./pages/AuthPages/EmailVerificationError";
import AlreadyVerified from "./pages/AuthPages/AlreadyVerified";

// Shell / Guards
import ProtectedRoute from "./route/ProtectedRoute";
import PublicOnlyRoute from "./route/PublicOnlyRoute";
import ApprovalGate from "./components/auth/ApprovalGate";
import UserApprovals from "./pages/Admin/UserApprovals";

// Layout
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";

// Core pages
import Home from "./pages/Dashboard/Home";
import UserProfiles from "./pages/UserProfiles";
import Calendar from "./pages/Calendar";
import Blank from "./pages/Blank";

// Projects
import AllProject from "./pages/Project/AllProject";
import AddProject from "./pages/Project/AddProject";
import Estimate from "./pages/Project/Estimate";
import ProjectDetails from "./pages/Project/ProjectDetails";

// Jobs
import AllJobs from "./pages/Jobs/AllJobs";
import CompletedJobs from "./pages/Jobs/CompletedJobs";
import AddJob from "./pages/Jobs/AddJob";
import EditJob from "./pages/Jobs/EditJob";
import ViewJob from "./pages/Jobs/ViewJob";

// Clients
import AllClients from "./pages/Clients/AllClients";
import AddClients from "./pages/Clients/AddClients";
import EditClients from "./pages/Clients/EditClients";
import ViewClient from "./pages/Clients/ViewClient";

// Candidates
import AllCandidate from "./pages/Candidate/AllCandidate";
import AddCandidate from "./pages/Candidate/AddCandidate";
import ViewCandidate from "./pages/Candidate/ViewCandidate";
import EditCandidate from "./pages/Candidate/EditCandidate";
import SmsPage from "./pages/Candidate/SmsPage";
import EmailPage from "./pages/Candidate/EmailPage";
import CandidatesDashboard from "./pages/Candidate/CandidatesDashboard";

// Forms (legacy)
import AllSubmission from "./pages/Forms/AllSubmission";
import CreateForm from "./pages/Forms/CreateForm";
import FormSubmission from "./pages/Forms/FormSubmission";
import SuccessFormSubmission from "./pages/Forms/SuccessFormSubmission";

// Profile Forms (new schema builder flow)
import AllSubmissionProfile from "./pages/Profile-Form/AllSubmission";
import ViewSubmissionProfile from "./pages/Profile-Form/ViewSubmission";
import EditSubmissionProfile from "./pages/Profile-Form/EditSubmission";
import CreateFormProfile from "./pages/Profile-Form/CreateForm";
import ProfileFormSubmission from "./pages/Profile-Form/FormSubmission";
import FormBuilder from "./pages/Profile-Form/FormBuilder";

// UI / Charts / Tables
import AllReport from "./pages/Report/AllReport";
import FormElements from "./pages/Forms/FormElements";
import BasicTables from "./pages/Tables/BasicTables";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import Avatars from "./pages/UiElements/Avatars";
import Buttons from "./pages/UiElements/Buttons";
import Images from "./pages/UiElements/Images";
import Videos from "./pages/UiElements/Videos";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";

// 404
import NotFound from "./pages/OtherPage/NotFound";
import FormSectionList from "./pages/Profile-Form/FormSectionList";

export default function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <ScrollToTop />
      <Routes>
        {/* Public submission routes */}
        <Route path="form-submission" element={<FormSubmission />} />
        <Route path="profile-submission" element={<ProfileFormSubmission />} />
        <Route path="form-success" element={<SuccessFormSubmission />} />

        {/* Public-only auth routes */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="signin" element={<SignIn />} />
          <Route path="signup" element={<SignUp />} />
          <Route path="email-verified" element={<EmailVerificationSuccess />} />
          <Route
            path="verification-error"
            element={<EmailVerificationError />}
          />
          <Route path="already-verified" element={<AlreadyVerified />} />
        </Route>

        {/* Protected app routes */}
        <Route path="/*" element={<ProtectedRoute />}>
          <Route
            element={
              <ApprovalGate>
                <AppLayout />
              </ApprovalGate>
            }
          >
            {/* Dashboard */}
            <Route index element={<Home />} />
            <Route path="profile" element={<UserProfiles />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="blank" element={<Blank />} />

            {/* Projects */}
            <Route path="all-projects" element={<AllProject />} />
            <Route path="add-projects" element={<AddProject />} />
            <Route path="estimate" element={<Estimate />} />
            <Route path="project-details" element={<ProjectDetails />} />

{/* Candidates */}
<Route path="candidates">
  <Route index element={<AllCandidate />} />
  <Route path="dashboard" element={<CandidatesDashboard />} />
  <Route path="all" element={<AllCandidate />} />
  <Route path="add" element={<AddCandidate />} />
  <Route path="edit" element={<EditCandidate />} />
  <Route path="view" element={<ViewCandidate />} />
  <Route path="sms" element={<SmsPage />} />
  <Route path="email" element={<EmailPage />} />
</Route>


            {/* Admin */}
            <Route path="admin/users/pending" element={<UserApprovals />} />

            {/* Jobs */}
            <Route path="jobs">
              <Route index element={<AllJobs />} />
              <Route path="all" element={<AllJobs />} />
              <Route path="completed" element={<CompletedJobs />} />
              <Route path="add" element={<AddJob />} />
              <Route path="edit" element={<EditJob />} />
              <Route path="view" element={<ViewJob />} />
            </Route>

            {/* Legacy Forms */}
            <Route path="form">
              <Route path="all-submission" element={<AllSubmission />} />
              <Route path="create" element={<CreateForm />} />
            </Route>

            {/* New Candidate Profile (schema-driven) */}
            <Route path="new-candidate-profile">
              <Route path="all-submission" element={<AllSubmissionProfile />} />
              <Route path="create" element={<CreateFormProfile />} />
              {/* Nested builder: /new-candidate-profile/builder/:id */}
              <Route path="builder/:id" element={<FormBuilder />} />
              <Route path="form-section-list" element={<FormSectionList />} />
            </Route>

            {/* Back-compat / direct builder route: /profile-form/builder/:id */}
            <Route path="profile-form">
              <Route path="builder/:id" element={<FormBuilder />} />
              <Route path="all-submission" element={<AllSubmissionProfile />} />
              <Route path="view-submission/:id" element={<ViewSubmissionProfile />} />
              <Route path="edit-submission/:id" element={<EditSubmissionProfile />} />
            </Route>

            {/* Clients */}
            <Route path="clients">
              <Route index element={<AllClients />} />
              <Route path="all" element={<AllClients />} />
              <Route path="add" element={<AddClients />} />
              <Route path="edit" element={<EditClients />} />
              <Route path="view" element={<ViewClient />} />
            </Route>

            {/* Reports */}
            <Route path="all-reports" element={<AllReport />} />

            {/* Forms & Tables */}
            <Route path="form-elements" element={<FormElements />} />
            <Route path="basic-tables" element={<BasicTables />} />

            {/* UI Elements */}
            <Route path="alerts" element={<Alerts />} />
            <Route path="badges" element={<Badges />} />
            <Route path="avatars" element={<Avatars />} />
            <Route path="buttons" element={<Buttons />} />
            <Route path="images" element={<Images />} />
            <Route path="videos" element={<Videos />} />

            {/* Charts */}
            <Route path="line-chart" element={<LineChart />} />
            <Route path="bar-chart" element={<BarChart />} />
          </Route>

          {/* Protected 404 inside shell */}
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Public catch-all 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
