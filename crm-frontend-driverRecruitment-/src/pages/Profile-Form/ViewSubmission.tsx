// src/pages/Profile-Form/ViewSubmission.tsx
import { useEffect, useState } from "react";
import { useParams, useNavigate, NavLink } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { fetchAllSubmission } from "../../redux/features/profile-form/slice";
import LoadingSpinner from "../../components/ui/loader/spinner";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { buildSubmissionProfileHTML } from "../../utils/buildProfileDocs";
import type { FormSubmission as FormSubmissionType } from "../../types/FormType";
import { ChevronLeftIcon } from "../../icons";
import FieldSelectionModal from "../../components/ui/FieldSelectionModal";
import api from "../../api/apiService";

type FormSubmission = FormSubmissionType & {
  id: number | string;
  form_id?: number | string;
  created_at?: string;
  updated_at?: string;
  payload?: Record<string, any>;
  profile_id?: number | string;
};

const ViewSubmission = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { allSubmission, status } = useAppSelector((s) => s.profileForm);
  const [submission, setSubmission] = useState<FormSubmission | null>(null);
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [downloadType, setDownloadType] = useState<'pdf' | 'doc'>('pdf');
  const [formSchema, setFormSchema] = useState<any>(null);

  useEffect(() => {
    // If we don't have the submission in state, fetch it
    if (!allSubmission.submissions || allSubmission.submissions.length === 0) {
      dispatch(fetchAllSubmission({ per_page: 100 }));
    }
  }, [dispatch, allSubmission.submissions]);

  useEffect(() => {
    if (id && allSubmission.submissions) {
      const found = allSubmission.submissions.find(
        (s: FormSubmission) => String(s.id) === String(id)
      );
      if (found) {
        setSubmission(found);
        // Fetch form schema
        if (found.form_id) {
          api.get("/forms/" + found.form_id)
            .then((formRes) => {
              if (formRes.data?.data?.schema) {
                setFormSchema(formRes.data.data.schema);
              }
            })
            .catch((err) => {
              console.error("Error fetching form schema:", err);
            });
        }
      }
    }
  }, [id, allSubmission.submissions]);

  const isLoading = status === "loading";

  if (isLoading && !submission) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="p-6">
        <PageMeta
          title="Submission Not Found"
          description="The requested submission could not be found"
        />
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Submission Not Found</h2>
          <p className="text-gray-600 mb-4">
            The submission you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate("/profile-form/all-submission")}
            className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600"
          >
            Back to All Submissions
          </button>
        </div>
      </div>
    );
  }

  const payload = (submission.payload || {}) as any;

  // Helper functions
  const getValue = (key: string, alt?: string[]): string => {
    const keys = [key, ...(alt || [])];
    for (const k of keys) {
      const val = payload[k];
      if (val !== undefined && val !== null && val !== "") {
        return Array.isArray(val) ? val.join(", ") : String(val);
      }
    }
    return "—";
  };

  const getArray = (key: string, alt?: string[]): string[] => {
    const keys = [key, ...(alt || [])];
    for (const k of keys) {
      const val = payload[k];
      if (Array.isArray(val) && val.length > 0) {
        return val;
      }
    }
    return [];
  };

  const getFileUrl = (key: string): string | null => {
    const val = payload[key];
    if (!val) return null;

    const baseUrl =
      (import.meta as any)?.env?.VITE_PHOTO_PATH ||
      "https://v1.driverecruitment.co.nz/storage";

    if (/^https?:\/\//i.test(val)) return val;
    return `${baseUrl.replace(/\/+$/, "")}/${String(val).replace(/^\/+/, "")}`;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    try {
      return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(dateStr));
    } catch {
      return dateStr;
    }
  };

  // Extract data
  const firstName = getValue("first_name");
  const middleName = getValue("middle_name");
  const lastName = getValue("last_name");
  const fullName = [firstName, middleName, lastName]
    .filter((n) => n !== "—")
    .join(" ");

  const phone = getValue("phone_number");
  const email = getValue("driver_profile_email", ["email"]);
  const streetAddress = getValue("street_address");
  const city = getValue("city");
  const town = getValue("town");
  const postalCode = getValue("postal_code");
  const address = [streetAddress, city, town, postalCode]
    .filter((a) => a !== "—")
    .join(", ");

  const areaCode = getValue("driver_profile_area_code");
  const dateOfBirth = getValue("driver_profile_date_of_birth");
  const experience = getValue("driver_years_experience", [
    "driver_profile_experience",
    "experience",
  ]);
  const ownTransport = getValue("own_transport");
  const salary = getValue("driver_profile_salary", ["hourly_rate", "rate"]);

  const industry = getArray("driver_industry_experience", [
    "driver_profile_industry",
    "industry",
  ]);
  const licenseClass = getArray("driver_license_class", [
    "driver_profile_license_class",
  ]);
  const gearbox = getArray("driver_gearbox_experience", [
    "driver_profile_gearbox",
  ]);
  const ppe = getArray("basic_ppe", ["driver_profile_ppe"]);
  const qualifications = getArray("driver_profile_qualifications", [
    "qualifications",
  ]);

  const candidateImage =
    getFileUrl("candidate_image") ||
    "https://via.placeholder.com/300x200?text=No+Photo";
  const driverLicenseFront = getFileUrl("driver_license_front");
  const driverLicenseBack = getFileUrl("driver_license_back");
  const visaUpload = getFileUrl("visa_upload");
  const candidateCv = getFileUrl("candidate_cv");
  const passportOrBirthCert = getFileUrl("passport_or_birth_cert");
  const otherDocuments = payload.other_documents || [];

  // Warehouse data
  const whYearsExperience = getValue("wh_years_experience");
  const whCompetencies = getArray("wh_competencies");
  const whForkliftLicense = getValue("wh_forklift_license");
  const whForkliftEndorsements = getArray("wh_forklift_endorsements");
  const whForkliftTypes = getArray("wh_forklift_types");
  const whYearsForkliftExperience = getValue("wh_years_forklift_experience");
  const whCompetencyLevel = getValue("wh_competency_level");

  // IEA (Physical Fitness)
  const ieaPhysicallyFit = getValue("iea_physically_fit");
  const ieaMaxLift = getValue("iea_max_lift");
  const ieaInjuryNotes = getValue("iea_injury_notes");

  // Traffic Management
  const tmExperience = getArray("tm_experience");

  // Roller Operator
  const rollerName = getValue("roller_name");
  const rollerDate = getValue("roller_date");
  const rollerYearsOnMachine = getValue("roller_years_on_machine");
  const rollerCompetencyLevel = getValue("roller_competency_level");
  const rollerTypes = getArray("roller_types");
  const rollerDrumTypes = getArray("roller_drum_types");
  const rollerMakes = getArray("roller_makes");
  const rollerKnowledge = getArray("roller_knowledge");
  const rollerSop = getArray("roller_sop");
  const rollerSpecialised = getArray("roller_specialised");

  // Dump Truck Operator
  const dumpName = getValue("dump_name");
  const dumpDate = getValue("dump_date");
  const dumpYearsOnTrucks = getValue("dump_years_on_trucks");
  const dumpCompetencyLevel = getValue("dump_competency_level");
  const dumpTypes = getArray("dump_types");
  const dumpSizes = getArray("dump_sizes");
  const dumpMakes = getArray("dump_makes");
  const dumpKnowledge = getArray("dump_knowledge");
  const dumpSiteMgmt = getArray("dump_site_mgmt");
  const dumpEnv = getArray("dump_env");
  const dumpSop = getArray("dump_sop");

  // Digger/Excavator Operator
  const diggerName = getValue("digger_name");
  const diggerDate = getValue("digger_date");
  const diggerYearsOnMachine = getValue("digger_years_on_machine");
  const diggerCompetencyLevel = getValue("digger_competency_level");
  const diggerTypes = getArray("digger_types");
  const diggerSize = getArray("digger_size");
  const diggerKnowledge = getArray("digger_knowledge");

  // Construction Carpentry
  const constructionFormName = getValue("construction_form_name");
  const constructionFormDate = getValue("construction_form_date");
  const constructionYearsInTrade = getValue("construction_years_in_trade");
  const constructionCompetencyLevel = getValue("construction_competency_level");
  const constructionTools = getArray("construction_tools");
  const constructionExperience = getArray("construction_experience");

  // FOH (Front of House) Hospitality
  const fohFormName = getValue("foh_form_name");
  const fohFormDate = getValue("foh_form_date");
  const fohYearsInTrade = getValue("foh_years_in_trade");
  const fohCompetencyLevel = getValue("foh_competency_level");
  const fohUniform = getArray("foh_uniform");
  const baristaHowLong = getValue("barista_how_long");
  const baristaVolume = getValue("barista_volume");
  const baristaEnv = getValue("barista_env");
  const baristaCoffeeArt = getValue("barista_coffee_art");
  const baristaGrinder = getValue("barista_grinder");
  const baristaPos = getValue("barista_pos");
  const barStaffEnv = getValue("bar_staff_env");
  const barStaffCocktail = getValue("bar_staff_cocktail");
  const barStaffLicensing = getValue("bar_staff_licensing");
  const barStaffTools = getArray("bar_staff_tools");
  const barStaffPos = getValue("bar_staff_pos");
  const dutyManagerCertNo = getValue("duty_manager_cert_no");
  const dutyManagerLicenseHeldFor = getValue("duty_manager_license_held_for");
  const dutyManagerWorkHistory = getValue("duty_manager_work_history");
  const dutyManagerLicensing = getValue("duty_manager_licensing");
  const restaurantWorkHistory = getValue("restaurant_work_history");
  const restaurantSilverService = getValue("restaurant_silver_service");
  const restaurantTables = getValue("restaurant_tables");
  const restaurantWineService = getValue("restaurant_wine_service");
  const cafeCanMakeCoffee = getValue("cafe_can_make_coffee");
  const cafeRoles = getValue("cafe_roles");
  const cafeFoodPrep = getValue("cafe_food_prep");
  const eventWorkHistory = getValue("event_work_history");
  const eventRoles = getValue("event_roles");

  // BOH (Back of House) Hospitality
  const bohCompetencyLevel = getValue("boh_competency_level");
  const chefYears = getValue("chef_years");
  const chefQualified = getValue("chef_qualified");
  const chefWorkHistory = getValue("chef_work_history");
  const chefStyles = getValue("chef_styles");
  const chefDietary = getValue("chef_dietary");
  const chefUniform = getArray("chef_uniform");
  const chefOwnKnives = getValue("chef_own_knives");
  const chefSoleCharge = getValue("chef_sole_charge");
  const chefHappyDishes = getValue("chef_happy_dishes");
  const cateringExperience = getValue("catering_experience");
  const cateringFoodPrep = getValue("catering_food_prep");
  const cateringCookedForService = getValue("catering_cooked_for_service");
  const cateringManageSection = getValue("catering_manage_section");
  const cateringHappyDishes = getValue("catering_happy_dishes");
  const khExperienced = getValue("kh_experienced");
  const khWorkHistory = getValue("kh_work_history");
  const khUnderstandsRole = getValue("kh_understands_role");
  const bohUniform = getArray("boh_uniform");

  // Welder/Fabricator
  const welderTechnical = getArray("welder_technical");
  const welderSafety = getArray("welder_safety");
  const welderSoftSkills = getArray("welder_soft_skills");
  const welderOwnTransport = getValue("welder_own_transport");
  const welderPpe = getArray("welder_ppe");
  const welderCompetency = getValue("welder_competency");
  const welderPlacesDone = getValue("welder_places_done");

  // CNC Operator
  const cncTechnical = getArray("cnc_technical");
  const cncSafety = getArray("cnc_safety");
  const cncSoftSkills = getArray("cnc_soft_skills");
  const cncOwnTransport = getValue("cnc_own_transport");
  const cncPpe = getArray("cnc_ppe");
  const cncCompetency = getValue("cnc_competency");
  const cncPlacesDone = getValue("cnc_places_done");

  // Drain Layer
  const drainCoreDuties = getArray("drain_core_duties");
  const drainKnowledge = getArray("drain_knowledge");
  const drainSafety = getArray("drain_safety");
  const drainSoftSkills = getArray("drain_soft_skills");
  const drainOwnTransport = getValue("drain_own_transport");
  const drainPpe = getArray("drain_ppe");
  const drainCompetency = getValue("drain_competency");
  const drainPlacesDone = getValue("drain_places_done");

  // Concrete Labor
  const concreteName = getValue("concrete_name");
  const concreteDate = getValue("concrete_date");
  const concreteKnowledge = getArray("concrete_knowledge");
  const concretePrepFormwork = getArray("concrete_prep_formwork");
  const concreteFinishing = getArray("concrete_finishing");
  const concreteHs = getArray("concrete_hs");
  const concreteQuality = getArray("concrete_quality");
  const concreteComments = getValue("concrete_comments");
  const concreteOwnTransport = getValue("concrete_own_transport");
  const concretePpe = getArray("concrete_ppe");
  const concreteCompetency = getValue("concrete_competency");
  const concretePlacesDone = getValue("concrete_places_done");

  // Cleaner
  const cleanerName = getValue("cleaner_name");
  const cleanerKnowledge = getArray("cleaner_knowledge");
  const cleanerTechniques = getArray("cleaner_techniques");
  const cleanerWaste = getArray("cleaner_waste");
  const cleanerHs = getArray("cleaner_hs");
  const cleanerEfficiency = getArray("cleaner_efficiency");
  const cleanerOwnTransport = getValue("cleaner_own_transport");
  const cleanerPpe = getArray("cleaner_ppe");
  const cleanerCompetency = getValue("cleaner_competency");
  const cleanerPlacesDone = getValue("cleaner_places_done");

  // Driver competencies
  const driverCompetencyLevel = getValue("driver_competency_level");
  const driverExperience = getArray("driver_experience");
  const driverConstructionExperience = getArray(
    "driver_construction_experience"
  );
  const driverWorkHistory1 = getValue("driver_work_history_company_1");
  const driverWorkHistory2 = getValue("driver_work_history_company_2");

  // Helper to render section with badges
  const renderBadgeList = (
    items: string[],
    colorClass: string = "bg-blue-100 text-blue-700"
  ) => {
    if (items.length === 0) return <span className="text-gray-400">—</span>;
    return (
      <div className="flex flex-wrap gap-1">
        {items.map((item, idx) => (
          <span
            key={idx}
            className={`inline-block px-2 py-1 ${colorClass} rounded text-xs`}
          >
            {item}
          </span>
        ))}
      </div>
    );
  };
  

  // Download handlers
  const toAbsolute = (p: string) =>
    /^https?:\/\//i.test(p)
      ? p
      : `${window.location.origin}${p.startsWith("/") ? "" : "/"}${p}`;

  function downloadAsPDF(selectedFields?: string[]) {
    if (!submission) return;
    const html = buildSubmissionProfileHTML(submission, {
      target: "pdf",
      // For PDF, a normal URL is fine:
      logoSrc: "/images/logo/driver-logo.png",
      baseFileUrl:
        (import.meta as any)?.env?.VITE_PHOTO_PATH ||
        "https://v1.driverecruitment.co.nz/storage",
      selectedFields,
    });

    const win = window.open("", "_blank");
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }

  const handleOpenDownloadModal = (type: 'pdf' | 'doc') => {
    setDownloadType(type);
    setShowFieldModal(true);
  };

  const handleConfirmDownload = (selectedFields: string[]) => {
    if (downloadType === 'pdf') {
      downloadAsPDF(selectedFields);
    } else {
      void downloadAsDoc(selectedFields);
    }
  };

  const downloadAsDoc = async (selectedFields?: string[]) => {
    const absoluteLogo = toAbsolute("/images/logo/driver-logo.png");
    const res = await fetch(absoluteLogo, { cache: "no-store" });
    const blob = await res.blob();
    const logoDataUrl: string = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(blob);
    });

    const html = buildSubmissionProfileHTML(submission, {
      target: "doc",
      logoSrc: logoDataUrl,
      baseFileUrl:
        (import.meta as any)?.env?.VITE_PHOTO_PATH ||
        "https://v1.driverecruitment.co.nz/storage",
      selectedFields,
    });

    const file = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = `submission_${submission.id}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="">
      {/* <PageMeta title={`Submission - ${fullName}`} description={`View detailed profile submission for ${fullName}`} />
      <PageBreadcrumb pageTitle={`Submission Details`} /> */}

      <PageMeta
        title="Details submission"
        description="Details profile submission"
      />
      <PageBreadcrumb pageTitle="Details submission" />
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ChevronLeftIcon className="w-5 h-5 mr-1" />
        Back to List
      </button>

      {/* Header Actions */}
      <div className="bg-white border-b sticky top-0 z-10 shadow-sm" style={{display:"none"}}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate("/profile-form/all-submission")}
              className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
            >
              <ChevronLeftIcon className="w-5 h-5 mr-1" />
              Back to All Submissions
            </button>

            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/profile-form/edit-submission/${id}`)}
                className="px-4 py-2 border border-blue-500 text-blue-500 rounded-lg hover:bg-blue-50 text-sm font-medium"
              >
                Edit Submission
              </button>
              <button
                onClick={() => handleOpenDownloadModal('pdf')}
                className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 text-sm font-medium"
              >
                Download PDF
              </button>
              <button
                onClick={() => handleOpenDownloadModal('doc')}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium"
              >
                Download DOC
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-8xl mx-auto  py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-8 mb-6 text-white shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h1 className="text-3xl font-bold mb-4">{fullName}</h1>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400">Submission ID</p>
                  <p className="font-semibold">{submission.id}</p>
                </div>
                {submission.profile_id && (
                  <div>
                    <p className="text-gray-400">Profile ID</p>
                    <p className="font-semibold">{submission.profile_id}</p>
                  </div>
                )}
                <div>
                  <p className="text-gray-400">Created</p>
                  <p className="font-semibold">
                    {formatDate(submission.created_at)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400">Updated</p>
                  <p className="font-semibold">
                    {formatDate(submission.updated_at)}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center lg:justify-end">
              <img
                src={candidateImage}
                alt="Profile"
                className="w-64 h-40 object-cover rounded-lg border-4 border-white shadow-xl"
              />
            </div>
          </div>
        </div>

        {/* Quick Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">
              Experience
            </p>
            <p className="text-lg font-bold text-gray-900">{experience}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">
              Own Transport
            </p>
            <p className="text-lg font-bold text-gray-900">{ownTransport}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">
              Expected Rate
            </p>
            <p className="text-lg font-bold text-gray-900">
              {salary !== "—" ? `$${salary}/hr` : "—"}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">
              Date of Birth
            </p>
            <p className="text-lg font-bold text-gray-900">{dateOfBirth}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow">
               <NavLink
  to={`/candidates/view?id=${(submission as any).candidate?.id}`}
  className="bg-[#ff9a17] text-white shadow-theme-xs hover:bg-[#d48115]disabled:bg-brand-300 px-5 py-3.5 text-sm"
>
  View Candidate
</NavLink>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Personal Details */}
          <div className="bg-white rounded-lg shadow">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Personal Details
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Full NameDate of Birth
                    </td>
                    <td className="py-3 text-gray-900">{fullName}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Phone</td>
                    <td className="py-3 text-gray-900">{phone}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Email</td>
                    <td className="py-3 text-gray-900">{email}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Address
                    </td>
                    <td className="py-3 text-gray-900">{address}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Area Code
                    </td>
                    <td className="py-3 text-gray-900">{areaCode}</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Date of Birth
                    </td>
                    <td className="py-3 text-gray-900">{dateOfBirth}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Professional Details */}
          <div className="bg-white rounded-lg shadow">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Professional Details
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Experience
                    </td>
                    <td className="py-3 text-gray-900">{experience}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Industry
                    </td>
                    <td className="py-3 text-gray-900">
                      {industry.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {industry.map((ind, idx) => (
                            <span
                              key={idx}
                              className="inline-block px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                            >
                              {ind}
                            </span>
                          ))}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      License Classes
                    </td>
                    <td className="py-3 text-gray-900">
                      {licenseClass.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {licenseClass.map((cls, idx) => (
                            <span
                              key={idx}
                              className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
                            >
                              {cls}
                            </span>
                          ))}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Gearbox
                    </td>
                    <td className="py-3 text-gray-900">
                      {gearbox.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {gearbox.map((gb, idx) => (
                            <span
                              key={idx}
                              className="inline-block px-2 py-1 bg-green-100 text-green-700 rounded text-xs"
                            >
                              {gb}
                            </span>
                          ))}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Own Transport
                    </td>
                    <td className="py-3 text-gray-900">{ownTransport}</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Expected Rate
                    </td>
                    <td className="py-3 text-gray-900">
                      {salary !== "—" ? `$${salary}/hr` : "—"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* PPE & Qualifications */}
        {(ppe.length > 0 || qualifications.length > 0) && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                PPE & Qualifications
              </h2>
            </div>
            <div className="p-6">
              <div className="flex flex-wrap gap-2">
                {[...ppe, ...qualifications].map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-block px-3 py-1.5 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Driver Profile Section */}
        {(driverCompetencyLevel !== "—" || driverExperience.length > 0) && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Driver Profile
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">
                      {driverCompetencyLevel}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Driver Experience
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        driverExperience,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Construction Experience
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        driverConstructionExperience,
                        "bg-red-100 text-red-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Work History Company 1
                    </td>
                    <td className="py-3 text-gray-900">{driverWorkHistory1}</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Work History Company 2
                    </td>
                    <td className="py-3 text-gray-900">{driverWorkHistory2}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Warehouse Profile */}
        {(whYearsExperience !== "—" || whCompetencies.length > 0) && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Warehouse Profile
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Years Experience
                    </td>
                    <td className="py-3 text-gray-900">{whYearsExperience}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">{whCompetencyLevel}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competencies
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(whCompetencies)}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Forklift License
                    </td>
                    <td className="py-3 text-gray-900">{whForkliftLicense}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Forklift Endorsements
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(whForkliftEndorsements)}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Forklift Types
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(whForkliftTypes)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Years Forklift Experience
                    </td>
                    <td className="py-3 text-gray-900">
                      {whYearsForkliftExperience}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Physical Fitness Assessment (IEA) */}
        {ieaPhysicallyFit !== "—" && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Physical Fitness Assessment
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Physically Fit
                    </td>
                    <td className="py-3 text-gray-900">{ieaPhysicallyFit}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Max Lift
                    </td>
                    <td className="py-3 text-gray-900">{ieaMaxLift}</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Injury Notes
                    </td>
                    <td className="py-3 text-gray-900">{ieaInjuryNotes}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Traffic Management */}
        {tmExperience.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Traffic Management
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Experience
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(tmExperience)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Roller Operator */}
        {rollerName !== "—" && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Roller Operator Competency
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Name
                    </td>
                    <td className="py-3 text-gray-900">{rollerName}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Date</td>
                    <td className="py-3 text-gray-900">{rollerDate}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Years on Machine
                    </td>
                    <td className="py-3 text-gray-900">
                      {rollerYearsOnMachine}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">
                      {rollerCompetencyLevel}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Roller Types
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(rollerTypes)}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Drum Types
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(rollerDrumTypes)}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Makes</td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(rollerMakes)}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Knowledge
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        rollerKnowledge,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Safe Operating Procedures
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        rollerSop,
                        "bg-yellow-100 text-yellow-700"
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Specialised Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        rollerSpecialised,
                        "bg-purple-100 text-purple-700"
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Dump Truck Operator */}
        {dumpName !== "—" && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Dump Truck Operator Competency
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Name
                    </td>
                    <td className="py-3 text-gray-900">{dumpName}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Date</td>
                    <td className="py-3 text-gray-900">{dumpDate}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Years on Trucks
                    </td>
                    <td className="py-3 text-gray-900">{dumpYearsOnTrucks}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">
                      {dumpCompetencyLevel}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Truck Types
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(dumpTypes)}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Truck Sizes
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(dumpSizes)}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Makes</td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(dumpMakes)}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Knowledge
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        dumpKnowledge,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Site Management
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        dumpSiteMgmt,
                        "bg-blue-100 text-blue-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Environment
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        dumpEnv,
                        "bg-indigo-100 text-indigo-700"
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Safe Operating Procedures
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        dumpSop,
                        "bg-yellow-100 text-yellow-700"
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Digger/Excavator Operator */}
        {diggerName !== "—" && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Digger / Excavator Operator Competency
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Name
                    </td>
                    <td className="py-3 text-gray-900">{diggerName}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Date</td>
                    <td className="py-3 text-gray-900">{diggerDate}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Years on Machine
                    </td>
                    <td className="py-3 text-gray-900">
                      {diggerYearsOnMachine}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">
                      {diggerCompetencyLevel}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Digger Types
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(diggerTypes)}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Sizes</td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(diggerSize)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Knowledge & Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        diggerKnowledge,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Construction Carpentry */}
        {constructionFormName !== "—" && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Construction / Carpentry Competency
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Name
                    </td>
                    <td className="py-3 text-gray-900">
                      {constructionFormName}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Date</td>
                    <td className="py-3 text-gray-900">
                      {constructionFormDate}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Years in Trade
                    </td>
                    <td className="py-3 text-gray-900">
                      {constructionYearsInTrade}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">
                      {constructionCompetencyLevel}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Tools</td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(constructionTools)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Experience
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        constructionExperience,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* FOH Hospitality */}
        {fohFormName !== "—" && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Front of House (FOH) Hospitality
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Name
                    </td>
                    <td className="py-3 text-gray-900">{fohFormName}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Date</td>
                    <td className="py-3 text-gray-900">{fohFormDate}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Years in Trade
                    </td>
                    <td className="py-3 text-gray-900">{fohYearsInTrade}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">{fohCompetencyLevel}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Uniform Requirements
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(fohUniform)}
                    </td>
                  </tr>
                  {/* Barista Details */}
                  {baristaHowLong !== "—" && (
                    <>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Barista: How Long
                        </td>
                        <td className="py-3 text-gray-900">{baristaHowLong}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Barista: Volume
                        </td>
                        <td className="py-3 text-gray-900">{baristaVolume}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Barista: Environment
                        </td>
                        <td className="py-3 text-gray-900">{baristaEnv}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Barista: Coffee Art
                        </td>
                        <td className="py-3 text-gray-900">
                          {baristaCoffeeArt}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Barista: Grinder
                        </td>
                        <td className="py-3 text-gray-900">{baristaGrinder}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Barista: POS
                        </td>
                        <td className="py-3 text-gray-900">{baristaPos}</td>
                      </tr>
                    </>
                  )}
                  {/* Bar Staff Details */}
                  {barStaffEnv !== "—" && (
                    <>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Bar Staff: Environment
                        </td>
                        <td className="py-3 text-gray-900">{barStaffEnv}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Bar Staff: Cocktail
                        </td>
                        <td className="py-3 text-gray-900">
                          {barStaffCocktail}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Bar Staff: Licensing
                        </td>
                        <td className="py-3 text-gray-900">
                          {barStaffLicensing}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Bar Staff: Tools
                        </td>
                        <td className="py-3 text-gray-900">
                          {renderBadgeList(barStaffTools)}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Bar Staff: POS
                        </td>
                        <td className="py-3 text-gray-900">{barStaffPos}</td>
                      </tr>
                    </>
                  )}
                  {/* Duty Manager Details */}
                  {dutyManagerCertNo !== "—" && (
                    <>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Duty Manager: Cert No
                        </td>
                        <td className="py-3 text-gray-900">
                          {dutyManagerCertNo}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Duty Manager: License Held For
                        </td>
                        <td className="py-3 text-gray-900">
                          {dutyManagerLicenseHeldFor}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Duty Manager: Work History
                        </td>
                        <td className="py-3 text-gray-900">
                          {dutyManagerWorkHistory}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Duty Manager: Licensing
                        </td>
                        <td className="py-3 text-gray-900">
                          {dutyManagerLicensing}
                        </td>
                      </tr>
                    </>
                  )}
                  {/* Restaurant Details */}
                  {restaurantWorkHistory !== "—" && (
                    <>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Restaurant: Work History
                        </td>
                        <td className="py-3 text-gray-900">
                          {restaurantWorkHistory}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Restaurant: Silver Service
                        </td>
                        <td className="py-3 text-gray-900">
                          {restaurantSilverService}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Restaurant: Tables
                        </td>
                        <td className="py-3 text-gray-900">
                          {restaurantTables}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Restaurant: Wine Service
                        </td>
                        <td className="py-3 text-gray-900">
                          {restaurantWineService}
                        </td>
                      </tr>
                    </>
                  )}
                  {/* Cafe Details */}
                  {cafeCanMakeCoffee !== "—" && (
                    <>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Cafe: Can Make Coffee
                        </td>
                        <td className="py-3 text-gray-900">
                          {cafeCanMakeCoffee}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Cafe: Roles
                        </td>
                        <td className="py-3 text-gray-900">{cafeRoles}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Cafe: Food Prep
                        </td>
                        <td className="py-3 text-gray-900">{cafeFoodPrep}</td>
                      </tr>
                    </>
                  )}
                  {/* Event Details */}
                  {eventWorkHistory !== "—" && (
                    <>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Event: Work History
                        </td>
                        <td className="py-3 text-gray-900">
                          {eventWorkHistory}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 font-semibold text-gray-600">
                          Event: Roles
                        </td>
                        <td className="py-3 text-gray-900">{eventRoles}</td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BOH Hospitality */}
        {bohCompetencyLevel !== "—" && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Back of House (BOH) Hospitality
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">{bohCompetencyLevel}</td>
                  </tr>
                  {/* Chef Details */}
                  {chefYears !== "—" && (
                    <>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Chef: Years
                        </td>
                        <td className="py-3 text-gray-900">{chefYears}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Chef: Qualified
                        </td>
                        <td className="py-3 text-gray-900">{chefQualified}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Chef: Work History
                        </td>
                        <td className="py-3 text-gray-900">
                          {chefWorkHistory}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Chef: Cooking Styles
                        </td>
                        <td className="py-3 text-gray-900">{chefStyles}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Chef: Dietary
                        </td>
                        <td className="py-3 text-gray-900">{chefDietary}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Chef: Uniform
                        </td>
                        <td className="py-3 text-gray-900">
                          {renderBadgeList(chefUniform)}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Chef: Own Knives
                        </td>
                        <td className="py-3 text-gray-900">{chefOwnKnives}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Chef: Sole Charge
                        </td>
                        <td className="py-3 text-gray-900">{chefSoleCharge}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Chef: Happy with Dishes
                        </td>
                        <td className="py-3 text-gray-900">
                          {chefHappyDishes}
                        </td>
                      </tr>
                    </>
                  )}
                  {/* Catering Details */}
                  {cateringExperience !== "—" && (
                    <>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Catering: Experience
                        </td>
                        <td className="py-3 text-gray-900">
                          {cateringExperience}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Catering: Food Prep
                        </td>
                        <td className="py-3 text-gray-900">
                          {cateringFoodPrep}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Catering: Cooked for Service
                        </td>
                        <td className="py-3 text-gray-900">
                          {cateringCookedForService}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Catering: Manage Section
                        </td>
                        <td className="py-3 text-gray-900">
                          {cateringManageSection}
                        </td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Catering: Happy with Dishes
                        </td>
                        <td className="py-3 text-gray-900">
                          {cateringHappyDishes}
                        </td>
                      </tr>
                    </>
                  )}
                  {/* Kitchen Hand Details */}
                  {khExperienced !== "—" && (
                    <>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Kitchen Hand: Experienced
                        </td>
                        <td className="py-3 text-gray-900">{khExperienced}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Kitchen Hand: Work History
                        </td>
                        <td className="py-3 text-gray-900">{khWorkHistory}</td>
                      </tr>
                      <tr className="border-b border-dashed">
                        <td className="py-3 font-semibold text-gray-600">
                          Kitchen Hand: Understands Role
                        </td>
                        <td className="py-3 text-gray-900">
                          {khUnderstandsRole}
                        </td>
                      </tr>
                    </>
                  )}
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      BOH Uniform Requirements
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(bohUniform)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Welder/Fabricator */}
        {welderTechnical.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Welder & Fabricator Competency
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Technical Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        welderTechnical,
                        "bg-blue-100 text-blue-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Safety Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        welderSafety,
                        "bg-yellow-100 text-yellow-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Soft Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        welderSoftSkills,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Own Transport
                    </td>
                    <td className="py-3 text-gray-900">{welderOwnTransport}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">PPE</td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        welderPpe,
                        "bg-purple-100 text-purple-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">{welderCompetency}</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Places Done
                    </td>
                    <td className="py-3 text-gray-900">{welderPlacesDone}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CNC Operator */}
        {cncTechnical.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                CNC Machine Operator Competency
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Technical Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        cncTechnical,
                        "bg-blue-100 text-blue-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Safety Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        cncSafety,
                        "bg-yellow-100 text-yellow-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Soft Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        cncSoftSkills,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Own Transport
                    </td>
                    <td className="py-3 text-gray-900">{cncOwnTransport}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">PPE</td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(cncPpe, "bg-purple-100 text-purple-700")}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">{cncCompetency}</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Places Done
                    </td>
                    <td className="py-3 text-gray-900">{cncPlacesDone}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Drain Layer */}
        {drainCoreDuties.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Drain Layer Labourer
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Core Duties
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        drainCoreDuties,
                        "bg-blue-100 text-blue-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Knowledge
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        drainKnowledge,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Safety Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        drainSafety,
                        "bg-yellow-100 text-yellow-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Soft Skills
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        drainSoftSkills,
                        "bg-indigo-100 text-indigo-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Own Transport
                    </td>
                    <td className="py-3 text-gray-900">{drainOwnTransport}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">PPE</td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        drainPpe,
                        "bg-purple-100 text-purple-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">{drainCompetency}</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Places Done
                    </td>
                    <td className="py-3 text-gray-900">{drainPlacesDone}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Concrete Labor */}
        {concreteName !== "—" && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Concrete Skilled Labour
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Name
                    </td>
                    <td className="py-3 text-gray-900">{concreteName}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">Date</td>
                    <td className="py-3 text-gray-900">{concreteDate}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Knowledge
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        concreteKnowledge,
                        "bg-blue-100 text-blue-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Prep & Formwork
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        concretePrepFormwork,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Finishing
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        concreteFinishing,
                        "bg-indigo-100 text-indigo-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Health & Safety
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        concreteHs,
                        "bg-yellow-100 text-yellow-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Quality
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        concreteQuality,
                        "bg-red-100 text-red-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Comments
                    </td>
                    <td className="py-3 text-gray-900">{concreteComments}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Own Transport
                    </td>
                    <td className="py-3 text-gray-900">
                      {concreteOwnTransport}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">PPE</td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        concretePpe,
                        "bg-purple-100 text-purple-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">{concreteCompetency}</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Places Done
                    </td>
                    <td className="py-3 text-gray-900">{concretePlacesDone}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Cleaner */}
        {cleanerName !== "—" && (
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="bg-blue-50 px-6 py-3 border-b">
              <h2 className="font-bold text-gray-900 uppercase text-sm">
                Cleaner Competency
              </h2>
            </div>
            <div className="p-6">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600 w-2/5">
                      Name
                    </td>
                    <td className="py-3 text-gray-900">{cleanerName}</td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Knowledge
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        cleanerKnowledge,
                        "bg-blue-100 text-blue-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Techniques
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        cleanerTechniques,
                        "bg-green-100 text-green-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Waste Management
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        cleanerWaste,
                        "bg-indigo-100 text-indigo-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Health & Safety
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        cleanerHs,
                        "bg-yellow-100 text-yellow-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Efficiency
                    </td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(
                        cleanerEfficiency,
                        "bg-purple-100 text-purple-700"
                      )}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Own Transport
                    </td>
                    <td className="py-3 text-gray-900">
                      {cleanerOwnTransport}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">PPE</td>
                    <td className="py-3 text-gray-900">
                      {renderBadgeList(cleanerPpe, "bg-red-100 text-red-700")}
                    </td>
                  </tr>
                  <tr className="border-b border-dashed">
                    <td className="py-3 font-semibold text-gray-600">
                      Competency Level
                    </td>
                    <td className="py-3 text-gray-900">{cleanerCompetency}</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-gray-600">
                      Places Done
                    </td>
                    <td className="py-3 text-gray-900">{cleanerPlacesDone}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Documents */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="bg-blue-50 px-6 py-3 border-b">
            <h2 className="font-bold text-gray-900 uppercase text-sm">
              Uploaded Documents
            </h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {driverLicenseFront && (
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-2 uppercase">
                    Driver's License (Front)
                  </p>
                  <img
                    src={driverLicenseFront}
                    alt="License Front"
                    className="w-full h-auto rounded-lg border shadow"
                  />
                </div>
              )}
              {driverLicenseBack && (
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-2 uppercase">
                    Driver's License (Back)
                  </p>
                  <img
                    src={driverLicenseBack}
                    alt="License Back"
                    className="w-full h-auto rounded-lg border shadow"
                  />
                </div>
              )}
              {visaUpload && (
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-2 uppercase">
                    Visa
                  </p>
                  <img
                    src={visaUpload}
                    alt="Visa"
                    className="w-full h-auto rounded-lg border shadow"
                  />
                </div>
              )}
              {passportOrBirthCert && (
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-2 uppercase">
                    Passport / Birth Certificate
                  </p>
                  <img
                    src={passportOrBirthCert}
                    alt="Passport"
                    className="w-full h-auto rounded-lg border shadow"
                  />
                </div>
              )}
              {candidateCv && (
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-2 uppercase">
                    CV/Resume
                  </p>
                  <a
                    href={candidateCv}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View CV
                  </a>
                </div>
              )}
              {otherDocuments.length > 0 && (
                <div className="md:col-span-2">
                  <p className="text-sm font-semibold text-gray-600 mb-2 uppercase">
                    Other Documents
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {otherDocuments.map((doc: string, idx: number) => {
                      const url = getFileUrl(doc);
                      return url ? (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Document {idx + 1}
                        </a>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <FieldSelectionModal
        isOpen={showFieldModal}
        onClose={() => setShowFieldModal(false)}
        onConfirm={handleConfirmDownload}
        title={`Select Fields for ${downloadType.toUpperCase()} Download`}
        formSchema={formSchema}
      />
    </div>
  );
};

export default ViewSubmission;
