import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { useEffect, useRef, useState } from "react";
import { fetchSingleForm, submitForm } from "../../redux/features/form/slice";
import Webcam from "react-webcam";
import AccordionDropdown from "../../components/common/AccordionDropdown";

import SignatureCanvas from "react-signature-canvas";
import DriverCheckTermAndCondition from "./DriverCheckTermAndCondition";
import TaxCodeCondition from "./TaxCodeCondition";
import signatureImage from "../../../public/images/signature/sign-here.png";
import LoadingSpinner from "../../components/ui/loader/spinner";

const FormSubmission = () => {
  const dispatch = useAppDispatch();

  const { currentForm, status, error } = useAppSelector((state) => state.form);
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const token = params.get("token");
  const [frontImage, setFrontImage] = useState<string>("");
  const [backImage, setBackImage] = useState<string>("");

  const webcamRef = useRef<Webcam>(null);

  // Camera toggle
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");

  // const frontWebcamRef = useRef<any>(null);
  // const backWebcamRef = useRef<any>(null);

  const sigCanvas = useRef<SignatureCanvas | null>(null);
  const sigCanvasDriverCheck = useRef<SignatureCanvas | null>(null);
  const sigCanvasTaxDeclaration = useRef<SignatureCanvas | null>(null);
  const sigAccCheck = useRef<SignatureCanvas | null>(null);
  const sigAcceptAuthority = useRef<SignatureCanvas | null>(null);
  const [hasSigned, setHasSigned] = useState(false);
  const [hasSignedDriverCheck, setSignedDriverCheck] = useState(false);
  const [hasSignedTaxDeclaration, setSignedTaxDeclaration] = useState(false);
  const [hasSignedAccCheck, setSignedAccCheck] = useState(false);
  const [hasSignAcceptAuthority, setSignAcceptAuthority] = useState(false);

  const navigate = useNavigate();
  // Capture photo from the front camera
  // const captureFrontPhoto = () => {
  //   const imageSrc = frontWebcamRef.current.getScreenshot();
  //   setFrontImage(imageSrc);
  // };

  // const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  // const handleOptionToggle = (option: string): void => {
  //   setSelectedOptions(prev =>
  //     prev.includes(option)
  //       ? prev.filter(item => item !== option)
  //       : [...prev, option]
  //   );
  // };

  // For work experience types
  // const [selectedExperience, setSelectedExperience] = useState<string[]>([]);

  // const handleExperienceChange = (expType: string): void => {
  //   setSelectedExperience(prev =>
  //     prev.includes(expType)
  //       ? prev.filter(item => item !== expType)
  //       : [...prev, expType]
  //   );
  // };

  // const [fitnessStatus, setFitnessStatus] = useState('');
  // const [maxLift, setMaxLift] = useState('');
  // const [injuryNotes, setInjuryNotes] = useState('');

  const handleClearSignature = () => {
    sigCanvas.current?.clear();
    setHasSigned(false);
  };

  const handleClearDriverSignature = () => {
    sigCanvasDriverCheck.current?.clear();
    setSignedDriverCheck(false);
  };
  const handleClearTaxDeclaration = () => {
    sigCanvasTaxDeclaration.current?.clear();
    setSignedTaxDeclaration(false);
  };
  const handleAccCheck = () => {
    sigAccCheck.current?.clear();
    setSignedAccCheck(false);
  };

  const handleBegin = (field: string) => {
    switch (field) {
      case "main":
        if (!hasSigned) setHasSigned(true);
        break;
      case "driverCheck":
        if (!hasSignedDriverCheck) setSignedDriverCheck(true);
        break;
      case "taxDeclaration":
        if (!hasSignedTaxDeclaration) setSignedTaxDeclaration(true);
        break;
      case "accCheck":
        if (!hasSignedAccCheck) setSignedAccCheck(true);
        break;
      case "acceptAuthority":
        if (!hasSignAcceptAuthority) setSignAcceptAuthority(true);
        break;
      default:
        break;
    }
  };

  const handleEnd = (field: string) => {
    switch (field) {
      case "main":
        if (!sigCanvas.current?.isEmpty()) setHasSigned(true);
        break;
      case "driverCheck":
        if (!sigCanvasDriverCheck.current?.isEmpty())
          setSignedDriverCheck(true);
        break;
      case "taxDeclaration":
        if (!sigCanvasTaxDeclaration.current?.isEmpty())
          setSignedTaxDeclaration(true);
        break;
      case "accCheck":
        if (!sigAccCheck.current?.isEmpty()) setSignedAccCheck(true);
        break;
      case "acceptAuthority":
        if (!sigAcceptAuthority.current?.isEmpty())
          setSignAcceptAuthority(true);
        break;
      default:
        break;
    }
  };

  const handleSigAcceptAuthority = () => {
    sigAcceptAuthority.current?.clear();
    setSignAcceptAuthority(false);
  };
  // Capture photo from the back camera
  const capturePhoto = (
    setImage: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const imgSrc = webcamRef.current?.getScreenshot();
    if (imgSrc) {
      // Create an image element
      const img = new Image();
      img.src = imgSrc;

      img.onload = () => {
        // Create a canvas to resize the image
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // Define the max width and height for resizing
        const maxWidth = 400; // Adjust the max width as needed
        const maxHeight = 400; // Adjust the max height as needed

        // Calculate the scale factor while maintaining aspect ratio
        const scaleFactor = Math.min(
          maxWidth / img.width,
          maxHeight / img.height
        );
        canvas.width = img.width * scaleFactor;
        canvas.height = img.height * scaleFactor;

        // Draw the image on the canvas with the new size
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Get the resized image as a data URL and set it in the state
        const resizedImage = canvas.toDataURL("image/jpeg");
        setImage(resizedImage);
      };
    }
  };
  useEffect(() => {
    if (token) {
      dispatch(fetchSingleForm({ token }));
    }
  }, [token, dispatch]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    const get = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement)?.value || "";

    const getText = (form: HTMLFormElement, name: string) =>
      (
        form.elements.namedItem(name) as
        | HTMLInputElement
        | HTMLTextAreaElement
        | null
      )?.value?.trim() || "";

    const getRadio = (form: HTMLFormElement, name: string) =>
      form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)
        ?.value || "";

    const getChecks = (form: HTMLFormElement, name: string) =>
      Array.from(
        form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)
      ).map((el) => el.value);

    const getSelect = (form: HTMLFormElement, name: string) =>
      (form.elements.namedItem(name) as HTMLSelectElement | null)?.value || "";

    const getFiles = async (
      form: HTMLFormElement,
      name: string,
      multiple: boolean = false
    ) => {
      const input = form.elements.namedItem(name) as HTMLInputElement | null;
      const files = input?.files;
      if (!files || files.length === 0) return multiple ? [] : null;
      const readFile = (file: File) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      if (multiple) {
        return await Promise.all(Array.from(files).map(readFile));
      }
      return await readFile(files[0]);
    };

    const driver_profile = {
      first_name: get("driver_profile_first_name"),
      middle_name: get("driver_profile_middle_name"),
      last_name: get("driver_profile_last_name"),

      street_address: get("driver_profile_street_address"),
      city: get("driver_profile_city"),
      town: get("driver_profile_town"),
      postal_code: get("driver_profile_postal_code"),
      photos: {
        front: frontImage || "",
        back: backImage || "",
      },
      previous_address: {
        street_address: get("driver_profile_prev_street_address"),
        city: get("driver_profile_prev_city"),
        town: get("driver_profile_prev_town"),
        postal_code: get("driver_profile_prev_postal_code"),
      },

      phone_number: get("driver_profile_phone_number"),
      area_code: get("driver_profile_area_code"),
      email: get("driver_profile_email"),
      date_of_birth: get("driver_profile_date_of_birth"),
      gender: get("driver_profile_gender"),
      place_of_birth: get("driver_profile_place_of_birth"),

      citizenship_status: get("driver_profile_citizenship_status"),
      ird_number: get("driver_profile_ird_number"),
      tax_code: get("driver_profile_tax_code"),
      bank_account_number: get("driver_profile_bank_account_number"),

      kiwi_enrolled: get("driver_profile_kiwi_enrolled"),
      kiwi_continue: get("driver_profile_kiwi_continue"),

      roles: getChecks(form, "driver_profile_roles"),

      otherSpecificDetails: getText(
        form,
        "driver_profile_other_specific_detail"
      ),
      experience: getRadio(form, "driver_profile_experience"),

      emergency_contact: {
        name: getText(form, "emergency_contact_name"),
        relationship: getText(form, "emergency_contact_relationship"),
        phone: getText(form, "emergency_contact_phone"),
      },
    };

    const drive_applicants = {
      builder_profile_driving_experience: getSelect(
        form,
        "builder_profile_driving_experience"
      ),
      builder_profile_backing_trucks_trailers: getText(
        form,
        "builder_profile_backing_trucks_trailers"
      ),
      criminal_convictions: {
        condition: getSelect(form, "builder_profile_criminal_convictions"),
        explain: getText(form, "builder_profile_criminal_convictions_explain"),
      },
      acc_related_claims: getSelect(form, "builder_profile_acc_claims"),

      acc_claims_explanation: getText(
        form,
        "builder_profile_acc_claims_explanation"
      ),
      wear_glass: {
        condition: getSelect(form, "builder_profile_wear_glass"),
        explain: getText(form, "builder_profile_wear_glass_explain"),
      },
      medical_condition: {
        condition: getSelect(form, "builder_profile_medical_conditions"),
        explain: getText(form, "builder_profile_medical_conditions_explain"),
      },
      medication: {
        condition: getSelect(form, "builder_profile_medication"),
        explain: getText(form, "builder_profile_medication_explain"),
      },
      vehicle_accidents: {
        condition: getSelect(form, "builder_profile_vehicle_accidents"),
        explain: getText(form, "vehicle_accidents_explanation"),
      },
    };

    const driving_experience = {
      experience_length: get("dr_driving_experience"), // text input
      vehicle_types: getChecks(form, "dr_vehicle_types"), // checkboxes
      gearbox_types: getChecks(form, "dr_gearbox_types"), // checkboxes
      work_experience: getText(form, "dr_work_experience"), // textarea
      metro_linehaul: getSelect(form, "dr_metro_linehaul"), // select
    };

    const employment_history = {
      company_1: {
        name: get("company_name"),
        title: get("your_title"),
        duties: getText(form, "duties"),
        reason_for_leaving: get("reason_for_leaving"),
        dates: get("wr_dates"),
      },

      references: [
        {
          name_first: get("reference_name_1_first"),
          name_last: get("reference_name_1_last"),
          company: get("reference_company_1"),
          position: get("reference_position_1"),
          phone: get("reference_phone_1"),
        },
        {
          name_first: get("reference_name_2_first"),
          name_last: get("reference_name_2_last"),
          company: get("reference_company_2"),
          position: get("reference_position_2"),
          phone: get("reference_phone_2"),
        },
      ],
    };

    const independent_contractor = {
      recruitment_date:
        getSelect(form, "iea_recruitment_date") || get("iea_recruitment_date"),

      print_name: getText(form, "print_name"),
      consents: getChecks(form, "iea_consents"),

      signature_image:
        (sigCanvas?.current as any)?.toDataURL?.("image/png") || "",
    };

    const driver_check = {
      holder_name: get("dc_holder_name"),
      company_name: get("dc_company_name"),
      licence_number: get("dc_licence_number"),
      licence_version: get("dc_licence_version"),
      dc_dates: get("dc_dates"),
      consent_period:
        getSelect(form, "dc_consent_period") || get("dc_consent_period"),
      signature_image:
        (sigCanvasDriverCheck?.current as any)?.toDataURL?.("image/png") || "",
      has_signed: (sigCanvasDriverCheck?.current as any)?.isEmpty
        ? !(sigCanvasDriverCheck as any).current.isEmpty()
        : true,
    };

    const tax_code_declaration = {
      // 1. Your details
      first_name: get("tax_decl_first_name"),
      last_name: get("tax_decl_last_name"),

      // IRD number, normalized to digits-only (optional, remove replace if you want raw)
      ird_number: (get("tax_decl_ird_number") || "").replace(/\D+/g, ""),

      // 2. Your tax code
      tax_code: (get("tax_code_value") || "").toUpperCase().trim(), // e.g. M, M SL, S, SH, ST, etc.

      // 3. Declaration
      declaration_name: {
        first_name:
          get("tax_decl_decl_first_name") || get("tax_decl_first_name"),
        last_name: get("tax_decl_decl_last_name") || get("tax_decl_last_name"),
      },

      // Signature image (Base64 PNG) and boolean
      signature_image:
        (sigCanvasTaxDeclaration?.current as any)?.toDataURL?.("image/png") ||
        "",

      // Date
      date: get("tax_decl_date"),
    };
    const pre_employment_check = {
      applicant: {
        first_name: get("pre_first_name"),
        middle_name: get("pre_middle_name"),
        last_name: get("pre_last_name"),
        alias: get("pre_alias"),
        phone_number: get("pre_phone_number"),
        gender: getRadio(form, "pre_gender"),
        status: getChecks(form, "pre_status"), // array
        address: {
          street_1: get("pre_street_address1"),
          street_2: get("pre_street_address2"),
          city: get("pre_city"),
          town: get("pre_town"),
          postal_code: get("pre_postal_code"),
        },
      },

      employer: {
        org_name: get("pre_org_name"),
        contact_name: get("pre_contact_name"),
        contact_phone: get("pre_contact_phone"),
        contact_email: get("pre_contact_email"),
      },

      consent: getChecks(form, "pre_consent"), // array

      signature_image:
        (sigAccCheck?.current as any)?.toDataURL?.("image/png") || "",
      has_signed: (sigAccCheck?.current as any)?.isEmpty
        ? !(sigAccCheck as any).current.isEmpty()
        : true,

      pre_date: get("pre_date"),
    };

    const acceptance_and_signatory = {
      consents: getChecks(form, "accept_consents"), // array of selected consent keys
      signature_image:
        (sigAcceptAuthority?.current as any)?.toDataURL?.("image/png") || "",
      has_signed: (sigAcceptAuthority?.current as any)?.isEmpty
        ? !(sigAcceptAuthority as any).current.isEmpty()
        : true,
      date: get("accept_date"),
    };

    const license_and_qualification = {
      licences_text: getText(form, "ic_licences_text"),
      licences_upload: await getFiles(form, "ic_licences_upload", true),
      insurance_text: getText(form, "ic_insurance_text"),
      insurance_upload: await getFiles(form, "ic_insurance_upload", true),
    };

    const invoicing = {
      withholding_tax: getRadio(form, "ic_withholding_tax"),
    };

    const payload = {
      driver_profile,
      drive_applicants,
      driving_experience,
      employment_history,
      driver_check,
      independent_contractor,
      tax_code_declaration,
      pre_employment_check,
      acceptance_and_signatory,
      license_and_qualification,
      invoicing,
    };
    console.log(payload);

    const token =
      new URLSearchParams(window.location.search).get("token") ?? "";
    if (!token) {
      return;
    }
    dispatch(submitForm({ token, payload }))
      .unwrap()
      .then(() => {
        navigate("/form-success");
      })
      .catch(() => {
        console.log(error);
      });
  };

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center h-screen w-screen">
        <div>
          <LoadingSpinner size="lg" />
          <p className="italic  mt-2">preparing your form</p>
        </div>
      </div>
    );
  }

  if (status === "failed") {
    return <div className="text-center text-red-500">Error: {error}</div>;
  }

  if (!currentForm) {
    return <div className="text-center text-gray-500">No form found</div>;
  }

  return (
    <div className="bg-gray-200 py-11">
      <div className="max-w-4xl mx-auto p-6 my-10 bg-white">
        <div className="drf-form-top-area mb-8">
          <div className="drf-form-top-logo mb-4">
            <img
              className=" mx-auto"
              src="https://driverecruitment.co.nz/wp-content/plugins/drive-recruitment-form-generator/public/images/dr-logo.png"
              alt="Logo"
            />
          </div>
          <div className="drf-description mb-6">
            <p className="text-gray-600">Can fill in the below</p>
          </div>
        </div>

        <form method="POST" onSubmit={handleSubmit}>
          {/* Full Name Section */}
          <div className="drf-generated-area mt-2 mb-6">
            <div className="drf-field-warning-msg">
              <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                Full Name <span className="text-red-500">*</span>
              </h4>
              <div className="full-name-inputs flex space-x-4">
                <div className="first-name-area drf-single-input-area flex-1">
                  <input
                    type="text"
                    name="first_name"
                    id="driver_profile_first_name"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label htmlFor="first_name" className="text-sm text-gray-600">
                    First Name
                  </label>
                </div>
                <div className="middle-name-area drf-single-input-area flex-1">
                  <input
                    type="text"
                    name="middle_name"
                    id="driver_profile_middle_name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="middle_name"
                    className="text-sm text-gray-600"
                  >
                    Middle Name
                  </label>
                </div>
                <div className="last-name-area drf-single-input-area flex-1">
                  <input
                    type="text"
                    name="last_name"
                    id="driver_profile_last_name"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label htmlFor="last_name" className="text-sm text-gray-600">
                    Last Name
                  </label>
                </div>
              </div>
            </div>

            {/* Address Section */}
            <div className="drf-field-warning-msg mt-2 mb-6">
              <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                Address <span className="text-red-500">*</span>
              </h4>
              <div className="flex flex-col space-y-4">
                <div className="w-full">
                  <input
                    type="text"
                    name="street_address"
                    id="driver_profile_street_address"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="street_address"
                    className="text-sm text-gray-600"
                  >
                    Street Address
                  </label>
                </div>

                <div className="flex space-x-4">
                  <div className="w-full">
                    <input
                      type="text"
                      name="city"
                      id="driver_profile_city"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label htmlFor="city" className="text-sm text-gray-600">
                      City
                    </label>
                  </div>

                  <div className="w-full">
                    <input
                      type="text"
                      name="town"
                      id="driver_profile_town"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label htmlFor="town" className="text-sm text-gray-600">
                      Town / Suburb
                    </label>
                  </div>

                  <div className="w-full">
                    <input
                      type="text"
                      name="postal_code"
                      id="driver_profile_postal_code"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="postal_code"
                      className="text-sm text-gray-600"
                    >
                      Postal Code
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="drf-field-warning-msg mt-2 mb-6">
              <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                Previous Address <span className="text-red-500">*</span>
              </h4>
              <div className="flex flex-col space-y-4">
                <div className="w-full">
                  <input
                    type="text"
                    name="street_address"
                    id="driver_profile_prev_street_address"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="street_address"
                    className="text-sm text-gray-600"
                  >
                    Street Address
                  </label>
                </div>

                <div className="flex space-x-4">
                  <div className="w-full">
                    <input
                      type="text"
                      name="city"
                      id="driver_profile_prev_city"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label htmlFor="city" className="text-sm text-gray-600">
                      City
                    </label>
                  </div>

                  <div className="w-full">
                    <input
                      type="text"
                      name="town"
                      id="driver_profile_prev_town"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label htmlFor="town" className="text-sm text-gray-600">
                      Town / Suburb
                    </label>
                  </div>

                  <div className="w-full">
                    <input
                      type="text"
                      name="postal_code"
                      id="driver_profile_prev_postal_code"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="postal_code"
                      className="text-sm text-gray-600"
                    >
                      Postal Code
                    </label>
                  </div>
                </div>
              </div>
            </div>
            {/* Role Selection Section */}
            <div className="drf-field-warning-msg mb-8">
              <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                Role you are applying for?{" "}
                <span className="text-red-500">*</span>
              </h4>
              <div className="drf-applying-role-inputs space-y-4">
                <label
                  htmlFor="forklift_operator"
                  className="block text-gray-700"
                >
                  <input
                    type="checkbox"
                    value="Forklift Operator"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Forklift Operator
                </label>
                <label
                  htmlFor="labourer_warehouse"
                  className="block text-gray-700"
                >
                  <input
                    type="checkbox"
                    value="Labourer / Warehouse"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Labourer / Warehouse
                </label>
                <label htmlFor="class_1_driver" className="block text-gray-700">
                  <input
                    type="checkbox"
                    value="Class 1 Driver"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Class 1 Driver
                </label>
                <label htmlFor="class_2_driver" className="block text-gray-700">
                  <input
                    type="checkbox"
                    value="Class 2 Driver"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Class 2 Driver
                </label>
                <label htmlFor="class_3_driver" className="block text-gray-700">
                  <input
                    type="checkbox"
                    value="Class 3 Driver"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Class 3 Driver
                </label>
                <label htmlFor="class_4_driver" className="block text-gray-700">
                  <input
                    type="checkbox"
                    value="Class 4 Driver"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Class 4 Driver
                </label>
                <label htmlFor="class_5_driver" className="block text-gray-700">
                  <input
                    type="checkbox"
                    value="Class 5 Driver"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Class 5 Driver
                </label>
                <label htmlFor="nurse" className="block text-gray-700">
                  <input
                    type="checkbox"
                    value="Nurse"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Nurse
                </label>
                <label htmlFor="admin" className="block text-gray-700">
                  <input
                    type="checkbox"
                    value="Admin"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Admin
                </label>
                <label htmlFor="caregiver" className="block text-gray-700">
                  <input
                    type="checkbox"
                    value="Caregiver"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Caregiver
                </label>
                <label htmlFor="other" className="block text-gray-700">
                  <input
                    type="checkbox"
                    value="Other"
                    name="driver_profile_roles"
                    id="driver_profile_roles"
                    className="mr-2"
                  />
                  Other
                </label>
              </div>
            </div>

            <div className="w-full">
              <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                If you selected other please specify details below
              </h4>
              <input
                type="text"
                name="driver_profile_other_specific_detail"
                id="driver_profile_other_specific_detail"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            {/* Mobile Number Section */}
            <div className="drf-field-warning-msg mt-2 mb-6">
              <div className="mobile-number-inputs flex space-x-4">
                <div className="number-area-code drf-single-input-area flex-1 w-2">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Area Code <span className="text-red-500">*</span>
                  </h4>
                  <input
                    type="text"
                    name="driver_profile_area_code"
                    id="driver_profile_area_code"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="nmbr_area_code"
                    className="text-sm text-gray-600"
                  >
                    Area Code
                  </label>
                </div>

                <div className="phone-number-area drf-single-input-area flex-1">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Mobile Number <span className="text-red-500">*</span>
                  </h4>
                  <input
                    type="text"
                    name="phone_number"
                    id="driver_profile_phone_number"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="phone_number"
                    className="text-sm text-gray-600"
                  >
                    Phone Number
                  </label>
                </div>
              </div>
            </div>

            {/* Mobile Number Section */}
            <div className="drf-field-warning-msg mt-2 mb-6">
              <div className="mobile-number-inputs flex space-x-4">
                <div className="number-area-code drf-single-input-area flex-1 w-2">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Email <span className="text-red-500">*</span>
                  </h4>
                  <input
                    type="text"
                    name="nmbr_area_code"
                    id="driver_profile_email"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="nmbr_area_code"
                    className="text-sm text-gray-600"
                  >
                    Email
                  </label>
                </div>
                <div className="phone-number-area drf-single-input-area flex-1">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Date of Birth <span className="text-red-500">*</span>
                  </h4>
                  <input
                    type="date"
                    name="driver_profile_date_of_birth"
                    id="driver_profile_date_of_birth"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="phone_number"
                    className="text-sm text-gray-600"
                  >
                    Date of Birth
                  </label>
                </div>
              </div>
            </div>

            <div>
              <div className="container mx-auto p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Camera Component (shared for both front/back) */}
                  <p>
                    Please take a photo of the front and back of your NZ drivers
                    license <span className="text-red-500">*</span>{" "}
                  </p>
                  <div className="flex flex-col items-center p-4 border border-gray-300 rounded-lg shadow-md col-span-2">
                    <Webcam
                      audio={false}
                      ref={webcamRef}
                      screenshotFormat="image/jpeg"
                      videoConstraints={{ facingMode }}
                      className="w-full h-auto rounded-lg"
                    />

                    <div className="mt-4 flex space-x-4">
                      <button
                        type="button"
                        onClick={() =>
                          setFacingMode((prev) =>
                            prev === "user" ? "environment" : "user"
                          )
                        }
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg shadow hover:bg-gray-600"
                      >
                        Switch Camera
                      </button>

                      <button
                        type="button"
                        onClick={() => capturePhoto(setFrontImage)}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600"
                      >
                        Capture Front
                      </button>

                      <button
                        type="button"
                        onClick={() => capturePhoto(setBackImage)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg shadow hover:bg-green-600"
                      >
                        Capture Back
                      </button>
                    </div>
                  </div>

                  {/* Previews */}
                  {frontImage && (
                    <div className="flex flex-col items-center p-4 border rounded-lg shadow-md">
                      <h4 className="text-lg font-semibold mb-2">
                        Front of License
                      </h4>
                      <img
                        src={frontImage}
                        alt="Front License"
                        className="w-full h-auto rounded-lg border shadow"
                      />
                    </div>
                  )}

                  {backImage && (
                    <div className="flex flex-col items-center p-4 border rounded-lg shadow-md">
                      <h4 className="text-lg font-semibold mb-2">
                        Back of License
                      </h4>
                      <img
                        src={backImage}
                        alt="Back License"
                        className="w-full h-auto rounded-lg border shadow"
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="drf-field-warning-msg mt-2 mb-6">
                <div className="mobile-number-inputs flex space-x-4">
                  <div className="number-area-code drf-single-input-area flex-1 w-2">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Gender
                    </h4>
                    <div className="flex items-center space-x-6">
                      {/* Male */}
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="driver_profile_gender"
                          value="Male"
                          id="driver_profile_gender"
                          className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                          required
                        />
                        <span className="text-gray-700">Male</span>
                      </label>

                      {/* Female */}
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="driver_profile_gender"
                          value="Female"
                          id="driver_profile_gender"
                          className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                          required
                        />
                        <span className="text-gray-700">Female</span>
                      </label>
                    </div>
                  </div>
                  <div className="phone-number-area drf-single-input-area flex-1">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Place of Birth
                    </h4>
                    <input
                      type="text"
                      name="driver_profile_place_of_birth"
                      id="driver_profile_place_of_birth"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="phone_number"
                      className="text-sm text-gray-600"
                    >
                      Place of Birth
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="drf-field-warning-msg mt-2 mb-6">
              <div className="mobile-number-inputs flex space-x-4">
                <div className="number-area-code drf-single-input-area flex-1 w-2">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Right to Work in NZ <span className="text-red-500">*</span>
                  </h4>
                  <select
                    name="citizenship_status"
                    id="driver_profile_citizenship_status"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="" disabled selected>
                      Select Citizenship Status
                    </option>
                    <option value="Citizen">Citizen</option>
                    <option value="Permanent Residence">
                      Permanent Residence
                    </option>
                    <option value="NZ Work Visa">NZ Work Visa</option>
                  </select>
                </div>
                <div className="phone-number-area drf-single-input-area flex-1">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    IRD Number <span className="text-red-500">*</span>
                  </h4>
                  <input
                    type="text"
                    name="driver_profile_ird_number"
                    id="driver_profile_ird_number"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="drf-field-warning-msg mt-2 mb-6">
              <div className="mobile-number-inputs flex space-x-4">
                <div className="number-area-code drf-single-input-area flex-1 w-2">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Tax Code
                  </h4>
                  <input
                    type="text"
                    name="driver_profile_tax_code"
                    id="driver_profile_tax_code"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="phone-number-area drf-single-input-area flex-1">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Bank Account Number <span className="text-red-500">*</span>
                  </h4>
                  <input
                    type="text"
                    name="driver_profile_bank_account_number"
                    id="driver_profile_bank_account_number"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="drf-field-warning-msg mt-2 mb-6">
              <div className="mobile-number-inputs flex space-x-4">
                <div className="number-area-code drf-single-input-area flex-1 w-2">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Are you already enrolled with Kiwi Saver{" "}
                    <span className="text-red-500">*</span>
                  </h4>
                  <select
                    name="driver_profile_kiwi_enrolled"
                    id="driver_profile_kiwi_enrolled"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="" disabled selected>
                      Please Select
                    </option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div className="phone-number-area drf-single-input-area flex-1">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Do you wish to continue with Kiwi Saver
                    <span className="text-red-500">*</span>
                  </h4>
                  <select
                    name="driver_profile_kiwi_continue"
                    id="driver_profile_kiwi_continue"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="" disabled selected>
                      Please Select
                    </option>
                    <option value="Opt_out">Opt out</option>
                    <option value="Rate 3%">
                      Continue Continuation Rate 3%
                    </option>
                    <option value="Rate 5%">
                      Continue Continuation Rate 5%
                    </option>
                    <option value="Rate 8%">
                      Continue Continuation Rate 6%
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <div className="drf-field-warning-msg mt-2 mb-6">
              <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                Emergency Contact Name<span className="text-red-500">*</span>
              </h4>
              <div className="mobile-number-inputs flex space-x-4">
                <div className="number-area-code drf-single-input-area flex-1 w-2">
                  <input
                    type="text"
                    name="emergency_contact_name"
                    id="emergency_contact_name"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="emergency_contact_name"
                    className="text-sm text-gray-600"
                  >
                    Full Name
                  </label>
                </div>
              </div>
            </div>

            <div className="drf-field-warning-msg mt-2 mb-6">
              <div className="mobile-number-inputs flex space-x-4">
                <div className="number-area-code drf-single-input-area flex-1 w-2">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Relationship to you<span className="text-red-500">*</span>
                  </h4>
                  <input
                    type="text"
                    name="emergency_contact_relationship"
                    id="emergency_contact_relationship"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="emergency_contact_relationship"
                    className="text-sm text-gray-600"
                  >
                    Please enter your Relative.
                  </label>
                </div>
                <div className="phone-number-area drf-single-input-area flex-1">
                  <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                    Emergency Contact Phone Number
                    <span className="text-red-500">*</span>
                  </h4>
                  <input
                    type="text"
                    name="emergency_contact_phone"
                    id="emergency_contact_phone"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor="emergency_contact_phone"
                    className="text-sm text-gray-600"
                  >
                    Please enter a valid phone number.
                  </label>
                </div>
              </div>
            </div>

            {currentForm.sections &&
              Array.isArray(currentForm.sections) &&
              currentForm?.sections?.includes("drive_applicants") && (
                <AccordionDropdown
                  title="THIS SECTION IS FOR DRIVE APPLICANTS"
                  required
                >
                  <h2 className="my-4">
                    Please only fill out if you are applying for a driving role
                  </h2>

                  {/* Dropdown: ACC Driving Experience  */}
                  <div className="number-area-code drf-single-input-area flex-1  mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      How many years driving experience for your current class
                      <span className="text-red-500">*</span>
                    </h4>
                    <select
                      name="builder_profile_driving_experience"
                      id="builder_profile_driving_experience"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Please Select
                      </option>
                      {Array.from({ length: 10 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Textarea: Explain Backing trucks Or Trailers */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Are you experienced with backing trucks and or trailers?
                      If so, please specify
                    </h4>
                    <textarea
                      name="builder_profile_backing_trucks_trailers"
                      id="builder_profile_backing_trucks_trailers"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                    ></textarea>
                    <label
                      htmlFor="builder_profile_backing_trucks_trailers"
                      className="text-sm text-gray-600"
                    >
                      Please explain your answer
                    </label>
                  </div>

                  {/* Textarea: Explain Criminal Convictions */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Do you have any criminal convictions*
                      <span className="text-red-500">*</span>
                    </h4>
                    <select
                      name="builder_profile_criminal_convictions"
                      id="builder_profile_criminal_convictions"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="" disabled selected>
                        Please Select
                      </option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  {/* Textarea: Explain Glasses or Contacts */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      If Yes, please explain
                    </h4>
                    <textarea
                      name="builder_profile_criminal_convictions_explain"
                      id="builder_profile_criminal_convictions_explain"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                    ></textarea>
                    <label
                      htmlFor="builder_profile_criminal_convictions_explain"
                      className="text-sm text-gray-600"
                    >
                      Please explain your answer
                    </label>
                  </div>

                  {/* Dropdown: ACC Claims */}
                  <div className="number-area-code drf-single-input-area flex-1  mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Have you had any ACC related claims in the last 5 years
                      <span className="text-red-500">*</span>
                    </h4>
                    <select
                      name="builder_profile_acc_claims"
                      id="builder_profile_acc_claims"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="" disabled selected>
                        Please Select
                      </option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  {/* Textarea: Explain ACC Claims */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      If Yes, please explain
                    </h4>
                    <textarea
                      name="builder_profile_acc_claims_explanation"
                      id="builder_profile_acc_claims_explanation"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                    ></textarea>
                    <label
                      htmlFor="builder_profile_acc_claims_explanation"
                      className="text-sm text-gray-600"
                    >
                      Please explain your answer
                    </label>
                  </div>

                  {/* Dropdown: Glasses or Contacts */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Do you wear glasses or contacts
                      <span className="text-red-500">*</span>
                    </h4>
                    <select
                      name="builder_profile_wear_glass"
                      id="builder_profile_wear_glass"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="" disabled selected>
                        Please Select
                      </option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  {/* Textarea: Explain Glasses or Contacts */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      If Yes, please explain
                    </h4>
                    <textarea
                      name="builder_profile_wear_glass_explain"
                      id="builder_profile_wear_glass_explain"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                    ></textarea>
                    <label
                      htmlFor="builder_profile_wear_glass_explain"
                      className="text-sm text-gray-600"
                    >
                      Please explain your answer
                    </label>
                  </div>

                  {/* Dropdown: Medical Conditions */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Do you have any existing medical conditions
                      <span className="text-red-500">*</span>
                    </h4>
                    <select
                      name="builder_profile_medical_conditions"
                      id="builder_profile_medical_conditions"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="" disabled selected>
                        Please Select
                      </option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  {/* Textarea: Explain Medical Conditions */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      If Yes, please explain
                    </h4>
                    <textarea
                      name="builder_profile_medical_conditions_explain"
                      id="builder_profile_medical_conditions_explain"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                    ></textarea>
                    <label
                      htmlFor="builder_profile_medical_conditions_explain"
                      className="text-sm text-gray-600"
                    >
                      Please explain your answer
                    </label>
                  </div>

                  {/* Dropdown: Medication */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Are you taking any medication
                      <span className="text-red-500">*</span>
                    </h4>
                    <select
                      name="builder_profile_medication"
                      id="builder_profile_medication"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="" disabled selected>
                        Please Select
                      </option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  {/* Textarea: Explain Medication */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      If Yes, please explain
                    </h4>
                    <textarea
                      name="builder_profile_medication_explain"
                      id="builder_profile_medication_explain"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                    ></textarea>
                    <label
                      htmlFor="builder_profile_medication_explain"
                      className="text-sm text-gray-600"
                    >
                      Please explain your answer
                    </label>
                  </div>

                  {/* Dropdown: Vehicle Accidents */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Have you been involved in any vehicle accidents in the
                      past 10 years<span className="text-red-500">*</span>
                    </h4>
                    <select
                      name="builder_profile_vehicle_accidents"
                      id="vehicle_accidents"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="" disabled selected>
                        Please Select
                      </option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  {/* Textarea: Explain Vehicle Accidents */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-10">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      If Yes, please explain
                    </h4>
                    <textarea
                      name="vehicle_accidents_explanation"
                      id="vehicle_accidents_explanation"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                    ></textarea>
                    <label
                      htmlFor="vehicle_accidents_explanation"
                      className="text-sm text-gray-600"
                    >
                      Please explain your answer
                    </label>
                  </div>
                </AccordionDropdown>
              )}
            {currentForm.sections &&
              Array.isArray(currentForm.sections) &&
              currentForm?.sections?.includes("driving_experience") && (
                <AccordionDropdown title="DRIVING EXPERIENCE" required>
                  <h2 className="my-4">
                    Please only fill out if you are applying for a driving role
                  </h2>

                  {/* Number of months/years of experience */}
                  <div className="number-area-code drf-single-input-area flex-1">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      How many months/years of CLASS experience do you have?
                    </h4>
                    <input
                      type="text"
                      name="dr_driving_experience"
                      id="dr_driving_experience"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="dr_driving_experience"
                      className="text-sm text-gray-600"
                    >
                      Please enter your driving experience
                    </label>
                  </div>

                  {/* Vehicle Types */}
                  <div className="flex space-x-4 mt-6">
                    <div className="flex-1">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        What different type of combination vehicles are you
                        skilled and experienced in?
                      </h4>
                      <div className="flex flex-col space-y-2">
                        <label className="inline-flex items-center text-sm text-gray-800">
                          <input
                            type="checkbox"
                            className="form-checkbox"
                            id="dr_vehicle_types"
                            name="dr_vehicle_types"
                            value="Truck & Trailer"
                          />
                          <span className="ml-2">Truck & Trailer</span>
                        </label>
                        <label className="inline-flex items-center text-sm text-gray-800">
                          <input
                            type="checkbox"
                            className="form-checkbox"
                            id="dr_vehicle_types"
                            name="dr_vehicle_types"
                            value="Semi-trailer"
                          />
                          <span className="ml-2">Semi-trailer</span>
                        </label>
                        <label className="inline-flex items-center text-sm text-gray-800">
                          <input
                            type="checkbox"
                            className="form-checkbox"
                            id="dr_vehicle_types"
                            name="dr_vehicle_types"
                            value="B-train (2x semi-trailers)"
                          />
                          <span className="ml-2">
                            B-train (2x semi-trailers)
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Gearbox Types */}
                    <div className="flex-1">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        What different gearbox types are you skilled in driving?
                      </h4>
                      <div className="flex flex-col space-y-2">
                        <label className="inline-flex items-center text-sm text-gray-800">
                          <input
                            type="checkbox"
                            className="form-checkbox"
                            name="dr_gearbox_types"
                            id="dr_gearbox_types"
                            value="Automatic"
                          />
                          <span className="ml-2">Automatic</span>
                        </label>
                        <label className="inline-flex items-center text-sm text-gray-800">
                          <input
                            type="checkbox"
                            className="form-checkbox"
                            name="dr_gearbox_types"
                            id="dr_gearbox_types"
                            value="Manual (5 or 6 speed)"
                          />
                          <span className="ml-2">Manual (5 or 6 speed)</span>
                        </label>
                        <label className="inline-flex items-center text-sm text-gray-800">
                          <input
                            type="checkbox"
                            className="form-checkbox"
                            name="dr_gearbox_types"
                            id="dr_gearbox_types"
                            value="Road-ranger (8;12;16 or 18 speed)"
                          />
                          <span className="ml-2">
                            Road-ranger (8;12;16 or 18 speed)
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Previous Work Experience */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Which companies did you work for in the
                      transport/freight/logistics industry in the past 1-5
                      years?
                      <span className="text-red-500">*</span>
                    </h4>
                    <textarea
                      name="dr_work_experience"
                      id="dr_work_experience"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                    ></textarea>
                    <label
                      htmlFor="dr_work_experience"
                      className="text-sm text-gray-600"
                    >
                      Please list the companies you've worked for
                    </label>
                  </div>

                  {/* Metro/Linehaul */}
                  {/* <div className="mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Are you open to both metro and linehaul?
                    </h4>
                    <select
                      name="dr_metro_linehaul"
                      id="dr_metro_linehaul"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="" disabled selected>
                        Please Select
                      </option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div> */}
                </AccordionDropdown>
              )}
            {currentForm.sections &&
              Array.isArray(currentForm.sections) &&
              currentForm?.sections?.includes("employment_history") && (
                <AccordionDropdown title="EMPLOYMENT HISTORY" required>
                  <h2 className="my-4">
                    Please only fill out if you are applying for a driving role
                  </h2>

                  {/* Company Name */}
                  <div className="number-area-code drf-single-input-area flex-1">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Company Name
                    </h4>
                    <input
                      type="text"
                      name="company_name"
                      id="company_name"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="company_name"
                      className="text-sm text-gray-600"
                    >
                      Please enter your company name
                    </label>
                  </div>

                  {/* Your Title */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Your title
                    </h4>
                    <input
                      type="text"
                      name="your_title"
                      id="your_title"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="your_title"
                      className="text-sm text-gray-600"
                    >
                      Please enter your job title
                    </label>
                  </div>

                  {/* Duties */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Duties
                    </h4>
                    <textarea
                      name="duties"
                      id="duties"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                    />
                    <label htmlFor="duties" className="text-sm text-gray-600">
                      Please describe your duties
                    </label>
                  </div>

                  {/* Reason for Leaving */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Reason for leaving
                    </h4>
                    <input
                      type="text"
                      name="reason_for_leaving"
                      id="reason_for_leaving"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="reason_for_leaving"
                      className="text-sm text-gray-600"
                    >
                      Please enter the reason for leaving
                    </label>
                  </div>
                  {/* Dates */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Dates
                    </h4>
                    <input
                      type="date"
                      name="wr_dates"
                      id="wr_dates"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label htmlFor="wr_dates" className="text-sm text-gray-600">
                      Please enter the dates
                    </label>
                  </div>
                  <p className="mt-[60px] mb-[50px] font-semi text-lg">
                    We also require two current work-related reference contacts.{" "}
                    <span className="text-red-500">*</span>
                  </p>
                  {/* Additional Company Section (Repeat for more companies) */}

                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Name
                    </h4>
                    <div className="flex space-x-4">
                      <input
                        type="text"
                        name="reference_name_1_first"
                        id="reference_name_1_first"
                        required
                        className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="First Name"
                      />
                      <input
                        type="text"
                        name="reference_name_1_last"
                        id="reference_name_1_last"
                        required
                        className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Last Name"
                      />
                    </div>
                  </div>
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Company Name
                    </h4>
                    <input
                      type="text"
                      name="reference_company_1"
                      id="reference_company_1"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* <div className="number-area-code drf-single-input-area flex-1 mt-6">
            <h4 className="top-title text-lg font-medium text-gray-800 mb-4">Your title</h4>
            <input
              type="text"
              name="reference_position_1"
              id="reference_position_1"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <label htmlFor="your_title_2" className="text-sm text-gray-600">Please enter your second job title</label>
          </div> */}

                  {/* Reference 1 - Company */}
                  {/* <div className="number-area-code drf-single-input-area flex-1 mt-6">
            <h4 className="top-title text-lg font-medium text-gray-800 mb-4">Reference 1 - Company</h4>
            <input
              type="text"
              name="reference_company_1"
              id="reference_company_1"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <label htmlFor="reference_company_1" className="text-sm text-gray-600">Please enter the company name</label>
          </div> */}

                  {/* Reference 1 - Position Held */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Position Held
                    </h4>
                    <input
                      type="text"
                      name="reference_position_1"
                      id="reference_position_1"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="reference_position_1"
                      className="text-sm text-gray-600"
                    >
                      Please enter the position held
                    </label>
                  </div>

                  {/* Reference 1 - Phone Number */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Phone Number
                    </h4>
                    <input
                      type="text"
                      name="reference_phone_1"
                      id="reference_phone_1"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="reference_phone_1"
                      className="text-sm text-gray-600"
                    >
                      Please enter a valid phone number
                    </label>
                  </div>
                  <hr className="my-[50px]" />
                  {/* Reference 2 - Name */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Name
                    </h4>
                    <div className="flex space-x-4">
                      <input
                        type="text"
                        name="reference_name_2_first"
                        id="reference_name_2_first"
                        required
                        className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="First Name"
                      />
                      <input
                        type="text"
                        name="reference_name_2_last"
                        id="reference_name_2_last"
                        required
                        className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Last Name"
                      />
                    </div>
                  </div>

                  {/* Reference 2 - Company */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Company
                    </h4>
                    <input
                      type="text"
                      name="reference_company_2"
                      id="reference_company_2"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Reference 2 - Position Held */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Position Held
                    </h4>
                    <input
                      type="text"
                      name="reference_position_2"
                      id="reference_position_2"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Reference 2 - Phone Number */}
                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Phone Number
                    </h4>
                    <input
                      type="text"
                      name="reference_phone_2"
                      id="reference_phone_2"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="reference_phone_2"
                      className="text-sm text-gray-600"
                    >
                      Please enter a valid phone number
                    </label>
                  </div>
                </AccordionDropdown>
              )}

            {currentForm.sections &&
              Array.isArray(currentForm.sections) &&
              currentForm?.sections?.includes(
                "independent_contractor"
              ) && (
                <AccordionDropdown
                  title="Independent Contractor"
                  required
                >
                  <div>
                    <h2 className="my-4 font-semibold text-lg ">
                      Independent Contractor
                    </h2>
                    <h2 className="my-4 font-semibold text-lg">Between</h2>
                    <p>
                      DRIVE Recruitment Ltd trading as DRIVE Recruitment (the
                      Employer) Situated at 7 Port Road, Seaview, Lower Hutt
                    </p>
                    <p className="font-semibold text-lg my-4">AND</p>
                    <input
                      type="text"
                      name="print_name"
                      id="print_name"
                      className="mt-2 mb-4 border-b-2"
                      required
                      placeholder="Print Name"
                    />
                    <span className="text-red-500">*</span>.
                    <h2 className="font-semibold text-lg my-2">
                      1. COMMENCEMENT
                    </h2>
                    <p className="mt-3 mb-2">
                      <strong>1.1</strong> This agreement is an individual
                      employment agreement entered into under the Employment
                      Relations Act 2000.
                    </p>
                    <div className="flex gap-2 mt-3 mb-2">
                      <p>
                        {" "}
                        <strong>1.2</strong> Your employment with the Employer
                        is recognized as commencing on{" "}
                      </p>{" "}
                      <div>
                        <input
                          type="date"
                          name="iea_recruitment_date"
                          id="iea_recruitment_date"
                          className="underline"
                          required
                        />
                        <span className="text-red-500">*</span>.
                      </div>
                    </div>
                    <div className="space-y-3">
                      {/* Option 1 */}
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="iea_consents"
                          value="moj_criminal_record_check"
                          className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">
                          I authorise the Criminal Records Unit, Ministry of
                          Justice, to provide me with the details of any
                          criminal convictions I may have which are held on the
                          Ministry of Justice's computer system.
                        </span>
                      </label>

                      {/* Option 2 */}
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="iea_consents"
                          id="iea_consents"
                          value="refs_and_data_consent"
                          className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">
                          DRIVE Recruitment Ltd (DRIVE) will contact the
                          referees you have listed to obtain references. DRIVE
                          will also gather and maintain personal information
                          related to your application in a confidential manner.
                          By ticking this box and signing below, you consent to
                          DRIVE and its affiliates collecting this information.
                          You confirm that all details provided are accurate and
                          truthful. Additionally, you agree to allow DRIVE to
                          refer you to their clients for potential employment
                          opportunities and understand that you will not
                          independently seek employment with DRIVE's clients.
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="iea_consents"
                          id="iea_consents"
                          value="driver_check_consent"
                          className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">
                          By ticking this box & signing below, you give DRIVE
                          and its associate’s permission to access your driving
                          history by performing a driver check.
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="iea_consents"
                          id="iea_consents"
                          value="moj_check_consent"
                          className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">
                          By ticking this box & signing below, you give DRIVE
                          and its associate’s permission to complete a ministry
                          of justice criminal record check.
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="iea_consents"
                          id="iea_consents"
                          value="privacy_rights_ack"
                          className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">
                          I acknowledge that I can withdraw my consent or
                          request to access, correct, or delete my information
                          at any time
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="iea_consents"
                          id="iea_consents"
                          value="accuracy_confirmation"
                          className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">
                          I confirm that the information provided in this form
                          is accurate and complete to the best of my knowledge.
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="nz_status"
                          value="info_use_consent"
                          className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">
                          I consent to my information being used as described
                          above
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="drug_test"
                          value="drug_test"
                          className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-gray-700">
                          A random or pre employment Drug test might occur before or during an assignment.
                        </span>
                      </label>
                    </div>
                    <div className="mt-[100px]">
                      <div className="w-[400px]">
                        <label>
                          Signature<span className="text-red-600">*</span>
                        </label>
                        <div className="mt-4 relative w-[400px] h-[200px]">
                          <SignatureCanvas
                            ref={sigCanvas}
                            onBegin={() => handleBegin("main")}
                            onEnd={() => handleEnd("main")}
                            penColor="black"
                            canvasProps={{
                              width: 400,
                              height: 200,
                              className:
                                "signature-canvas bg-gray-200 border border-gray-300 relative ",
                            }}
                          />

                          {!hasSigned && (
                            <img
                              src={signatureImage}
                              alt="Sign here"
                              className="absolute inset-0 m-auto opacity-40 pointer-events-none w-[500px] h-auto"
                            />
                          )}
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={handleClearSignature}
                            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-gray-500 rounded-sm hover:bg-gray-600"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </AccordionDropdown>
              )}
            {currentForm.sections &&
              Array.isArray(currentForm.sections) &&
              currentForm?.sections?.includes("driver_check") && (
                <AccordionDropdown
                  title="Click to continue to Drivers Check"
                  required
                >
                  <div>
                    <img
                      src="https://driverecruitment.co.nz/wp-content/plugins/drive-recruitment-form-generator/public/images/1.png"
                      alt="image"
                    />

                    <p className="mt-10">
                      Each person who gives consent to their
                      company/organisation to access their information in Driver
                      Check must complete this form (copy it as many times as
                      you need or print more from
                      www.nzta.govt.nz/form-DC-consent). Please carefully read
                      the information over the page about giving your consent
                      before you sign this form.
                    </p>

                    <h2 className="font-semibold text-xl mt-10">
                      Liscense holder’s details
                    </h2>
                    <p className="italic mt-4">
                      You must fill in all fields in this section marked with an
                      asterisk (<span className="text-red-600">*</span>).
                    </p>
                    <div className="phone-number-area drf-single-input-area flex-1">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        I, <span className="text-red-500">*</span>
                      </h4>
                      <input
                        type="text"
                        name="dc_holder_name"
                        id="dc_holder_name"
                        required
                        className="w-sm px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <label
                      htmlFor="dc_holder_name"
                      className="text-sm text-gray-600"
                    >
                      I, *(licence holder’s name)
                    </label>

                    <div className="mt-4 phone-number-area drf-single-input-area flex-1">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        Authorise , <span className="text-red-500">*</span>
                      </h4>
                      <input
                        type="text"
                        name="dc_company_name"
                        id="dc_company_name"
                        required
                        className="w-sm px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <label
                      htmlFor="dc_holder_name"
                      className="text-sm text-gray-600"
                    >
                      *(company name)
                    </label>
                    <p className="mt-4">
                      to access my driver licence status using the Waka Kotahi
                      NZ Transport Agency Driver Check service.
                    </p>

                    <div className="phone-number-area drf-single-input-area flex-1 mt-[40px]">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        Driver license number ,{" "}
                        <span className="text-red-500">*</span>
                      </h4>
                      <input
                        type="text"
                        name="dc_licence_number"
                        id="dc_licence_number"
                        required
                        className="w-sm px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="phone-number-area drf-single-input-area flex-1 mt-4">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        Driver license version number ,{" "}
                        <span className="text-red-500">*</span>
                      </h4>
                      <input
                        type="text"
                        name="dc_licence_version"
                        id="dc_licence_version"
                        required
                        className="w-sm px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <hr className="my-[100px]" />
                    <p className="text-md font-semibold">Period of consent</p>

                    <p className="mt-[40px]">
                      I give consent for a period of{" "}
                      <span className="text-red-500">*</span>
                    </p>
                    <select
                      name="dc_consent_period"
                      id="dc_consent_period"
                      required
                      className="w-sm mt-4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="12" disabled selected>
                        Please Select
                      </option>
                      <option value="12_month">12 month</option>
                      <option value="contact_or_employee_duration">
                        For the duration of my employment and contact with this
                        company
                      </option>
                    </select>

                    <div className="mt-[100px]">
                      <div className="w-[400px]">
                        <label>
                          Signature<span className="text-red-600">*</span>
                        </label>
                        <div className="mt-4 relative w-[400px] h-[200px]">
                          <SignatureCanvas
                            ref={sigCanvasDriverCheck}
                            onBegin={() => handleBegin("driverCheck")}
                            onEnd={() => handleEnd("driverCheck")}
                            penColor="black"
                            canvasProps={{
                              width: 400,
                              height: 200,
                              className:
                                "signature-canvas bg-gray-200 border border-gray-300 relative ",
                            }}
                          />

                          {!hasSignedDriverCheck && (
                            <img
                              src={signatureImage}
                              alt="Sign here"
                              className="absolute inset-0 m-auto opacity-40 pointer-events-none w-[500px] h-auto"
                            />
                          )}
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={handleClearDriverSignature}
                            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-gray-500 rounded-sm hover:bg-gray-600"
                          >
                            Clear
                          </button>
                        </div>

                        <div className="number-area-code drf-single-input-area flex-1 mt-6">
                          <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                            Dates
                          </h4>
                          <input
                            type="date"
                            name="dc_dates"
                            id="dc_dates"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <label
                            htmlFor="wr_dates"
                            className="text-sm text-gray-600"
                          >
                            Please enter the dates
                          </label>
                        </div>
                      </div>
                    </div>

                    <DriverCheckTermAndCondition />
                  </div>
                </AccordionDropdown>
              )}

            {currentForm.sections &&
              Array.isArray(currentForm.sections) &&
              currentForm?.sections?.includes("tax_code_declaration") && (
                <AccordionDropdown
                  title="Click to continue to Tax Code Declaration"
                  required
                >
                  <div>
                    <p className="mt-10">
                      Use this form if you’re receiving salary or wages as an
                      employee. If you’re a contractor or use a WT tax code,
                      you’ll need to use the Tax rate notification for
                      contractors (IR330C) form.
                    </p>
                    <p className="mt-[50px] mb-[20px] font-bold text-xl">
                      Once completed:
                    </p>
                    <p>
                      <strong>Employee</strong> - Give this form to your
                      employer. If you receive a payment such as a benefit or
                      superannuation, return this form to Work and Income.
                    </p>
                    <p className="mt-[40px]">
                      {" "}
                      <strong>Employer</strong> - Do not send this form to
                      Inland Revenue. You must keep this completed IR330 with
                      your business records for seven years following the last
                      wage payment you make to the employee. When an employee
                      gives you this form you must change their tax code, even
                      if you have received different advice in the past.
                    </p>

                    <p className="mt-10">
                      <strong>1.</strong> Your details
                    </p>

                    <div className="number-area-code drf-single-input-area flex-1 mt-6">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        Name <span className="text-red-600">*</span>
                      </h4>
                      <div className="flex space-x-4">
                        <div className="w-1/2">
                          <label
                            htmlFor="tax_decl_first_name"
                            className="block text-sm font-medium text-gray-700 mb-1"
                          >
                            First Name
                          </label>
                          <input
                            type="text"
                            name="tax_decl_first_name"
                            id="tax_decl_first_name"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="First Name"
                          />
                        </div>
                        <div className="w-1/2">
                          <label
                            htmlFor="tax_decl_last_name"
                            className="block text-sm font-medium text-gray-700 mb-1"
                          >
                            Last Name
                          </label>
                          <input
                            type="text"
                            name="tax_decl_last_name"
                            id="tax_decl_last_name"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Last Name"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="number-area-code drf-single-input-area flex-1 mt-6">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        IRD number <span className="text-red-600">*</span>
                      </h4>
                      <div className="flex space-x-4">
                        <div className="w-1/2">
                          <input
                            type="number"
                            name="tax_decl_ird_number"
                            id="tax_decl_ird_number"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder=""
                          />
                          <label
                            htmlFor="tax_decl_ird_number"
                            className="block text-sm font-medium text-gray-700 mb-1"
                          >
                            8 digit number
                          </label>
                        </div>
                        <div className="w-1/2"></div>
                      </div>
                    </div>

                    <hr className="my-[100px]" />

                    <p className="mt-[50px] mb-[20px] font-bold text-xl">
                      2. Your tax code
                    </p>

                    <p className="mt-4">
                      You must complete a separate Tax code declaration (IR330)
                      for each source of income Choose only ONE tax code Refer
                      to the flowchart on page 2 and then enter a tax code here.
                      If you’re a casual agricultural worker, shearer, shearing
                      shed-hand, recognized seasonal worker, election day worker
                      or have a tailored tax code refer to “Other tax code
                      options” at the bottom of page 2, choose your tax code and
                      enter it in the tax code circle
                    </p>
                    <p className="mt-4">
                      You must complete a separate Tax code declaration (IR330)
                      for each source of income Choose only ONE tax code Refer
                      to the flowchart on page 2 and then enter a tax code here.
                    </p>
                    <p className="mt-4">
                      If you’re a casual agricultural worker, shearer, shearing
                      shed-hand, recognized seasonal worker, election day worker
                      or have a tailored tax code refer to “Other tax code
                      options” at the bottom of page 2, choose your tax code and
                      enter it in the tax code circle
                    </p>

                    <h4 className="top-title text-lg font-medium text-gray-800 mt-6 mb-2 ">
                      Tax Code{" "}
                    </h4>
                    <div className="w-[200px] ">
                      <input
                        type="text"
                        name="tax_code_value"
                        id="tax_code_value"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder=""
                      />
                    </div>

                    <p className="mt-[50px] mb-[20px] font-bold text-xl">
                      3. Declaration
                    </p>
                    <div className="number-area-code drf-single-input-area flex-1 mt-6">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        Name <span className="text-red-600">*</span>
                      </h4>
                      <div className="flex space-x-4">
                        <div className="w-1/2">
                          <label
                            htmlFor="tax_decl_decl_first_name"
                            className="block text-sm font-medium text-gray-700 mb-1"
                          >
                            First Name
                          </label>
                          <input
                            type="text"
                            name="tax_decl_decl_first_name"
                            id="tax_decl_decl_first_name"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="First Name"
                          />
                        </div>
                        <div className="w-1/2">
                          <label
                            htmlFor="tax_decl_decl_first_name"
                            className="block text-sm font-medium text-gray-700 mb-1"
                          >
                            Last Name
                          </label>
                          <input
                            type="text"
                            name="tax_decl_decl_last_name"
                            id="tax_decl_decl_last_name"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Last Name"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-[100px]">
                      <div className="w-[400px]">
                        <label>
                          Signature<span className="text-red-600">*</span>
                        </label>
                        <div className="mt-4 relative w-[400px] h-[200px]">
                          <SignatureCanvas
                            ref={sigCanvasTaxDeclaration}
                            penColor="black"
                            onBegin={() => handleBegin("taxDeclaration")}
                            onEnd={() => handleEnd("taxDeclaration")}
                            canvasProps={{
                              width: 400,
                              height: 200,
                              className:
                                "signature-canvas bg-gray-200 border border-gray-300 relative",
                            }}
                          />

                          {!hasSignedTaxDeclaration && (
                            <img
                              src={signatureImage}
                              alt="Sign here"
                              className="absolute inset-0 m-auto opacity-40 pointer-events-none w-[500px] h-auto"
                            />
                          )}
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={handleClearTaxDeclaration}
                            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-gray-500 rounded-sm hover:bg-gray-600"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="number-area-code drf-single-input-area flex-1 mt-6">
                      <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                        Dates
                      </h4>
                      <input
                        type="date"
                        name="tax_decl_date"
                        id="tax_decl_date"
                        required
                        className="w-sm px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <br />
                      <label htmlFor="dates" className="text-sm text-gray-600">
                        Date
                      </label>
                    </div>

                    <img
                      className="mt-[50px]"
                      src="https://driverecruitment.co.nz/wp-content/plugins/drive-recruitment-form-generator/public/images/2.jpg"
                      alt="salary_image"
                    />
                    <img
                      className="mt-[50px]"
                      src="https://driverecruitment.co.nz/wp-content/plugins/drive-recruitment-form-generator/public/images/3.jpg"
                      alt="salary_image"
                    />

                    <TaxCodeCondition />
                  </div>
                </AccordionDropdown>
              )}
            {currentForm.sections &&
              Array.isArray(currentForm.sections) &&
              currentForm?.sections?.includes("pre_employment_check") && (
                <AccordionDropdown
                  title="Continue to Pre-employment check request for ACC claims injury history"
                  required
                >
                  <img
                    src="https://driverecruitment.co.nz/wp-content/plugins/drive-recruitment-form-generator/public/images/4.jpg"
                    alt="logo"
                    className="w-[200px]"
                  />
                  <h2 className="text-xl font-semibold mt-10">
                    Pre employment check r equest for ACC claims injury history
                  </h2>
                  <p className="mt-[50px]">
                    <strong>Please Read:</strong> Please complete this form and
                    then email it to preemploymentchecks@acc.co.nz. Please
                    provide a valid proof of identification: These include but
                    are not limited to; Driver’s Licence, Passport, 18+ Card,
                    Birth Certificate, or Statutory Declaration signed by the
                    Police or JP.
                  </p>

                  <p className="mt-[50px]">
                    <strong>IMPORTANT</strong>- Employers and recruitment
                    agencies: This form is valid for 1 month from the date
                    signed by the applicant & unless the job applicant gives
                    specific permission, the claims history provided will not
                    include information about any:
                  </p>

                  <ul className="list-disc list-inside space-y-1 pl-4 mt-4">
                    <li>
                      mental injury as a consequence of physical injury claims
                    </li>
                    <li>
                      declined claims including accredited employer claims
                    </li>
                    <li>treatment injury claims</li>
                    <li>claims occurring more than 10 years ago</li>
                    <li>sensitive claims</li>
                    <li>wilfully self-inflicted claims</li>
                    <li>accidental death claim dependents</li>
                  </ul>

                  <p className="text-xl font-semibold mt-10">
                    PART A: IDENTIFYING DETAILS
                  </p>

                  <p className="text-xl font-semibold mt-10">
                    1. JOB APPLICANT’S DETAILS
                  </p>
                  <div className="drf-field-warning-msg">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Name
                    </h4>
                    <div className="full-name-inputs flex space-x-4">
                      <div className="first-name-area drf-single-input-area flex-1">
                        <input
                          type="text"
                          name="pre_first_name"
                          id="pre_first_name"
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <label
                          htmlFor="pre_first_name"
                          className="text-sm text-gray-600"
                        >
                          First Name
                        </label>
                      </div>
                      <div className="middle-name-area drf-single-input-area flex-1">
                        <input
                          type="text"
                          name="pre_middle_name"
                          id="pre_middle_name"
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <label
                          htmlFor="pre_middle_name"
                          className="text-sm text-gray-600"
                        >
                          Middle Name
                        </label>
                      </div>
                      <div className="last-name-area drf-single-input-area flex-1">
                        <input
                          type="text"
                          name="pre_last_name"
                          id="pre_last_name"
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <label
                          htmlFor="pre_last_name"
                          className="text-sm text-gray-600"
                        >
                          Last Name
                        </label>
                      </div>
                    </div>
                  </div>
                  <h4 className="top-title text-lg mt-4 font-medium text-gray-800 mb-4">
                    Also known as (e.g Maiden name):
                  </h4>
                  <div className="first-name-area drf-single-input-area flex-1">
                    <input
                      type="text"
                      name="pre_alias"
                      id="pre_alias"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <h4 className="top-title text-lg mt-4 font-medium text-gray-800 mb-4">
                    Phone Number
                  </h4>
                  <div className="last-name-area drf-single-input-area flex-1">
                    <input
                      type="text"
                      name="pre_phone_number"
                      id="pre_phone_number"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor="pre_phone_number"
                      className="text-sm text-gray-600"
                    >
                      Please enter a valid phone number.
                    </label>
                  </div>
                  <h4 className="top-title text-lg mt-4 font-medium text-gray-800 mb-4">
                    Gender
                  </h4>
                  <div className="flex items-center space-x-6">
                    {/* Male */}
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="pre_gender"
                        id="pre_gender"
                        value="male"
                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                        required
                      />
                      <span className="text-gray-700">Male</span>
                    </label>

                    {/* Female */}
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="pre_gender"
                        value="female"
                        id="pre_gender"
                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                        required
                      />
                      <span className="text-gray-700">Female</span>
                    </label>
                  </div>
                  <h4 className="top-title text-lg mt-4 font-medium text-gray-800 mb-4">
                    (please tick)
                  </h4>
                  <div className="space-y-3">
                    {/* Option 1 */}
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="pre_status"
                        id="pre_status"
                        value="less_than_6_months"
                        className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        If Less than 6 months in New Zealand.
                      </span>
                    </label>

                    {/* Option 2 */}
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="pre_status"
                        id="pre_status"
                        value="no_recent_injury"
                        className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        I have not had an accident related injury in the last 6
                        months.
                      </span>
                    </label>
                  </div>
                  <div className="drf-field-warning-msg mt-6 mb-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Address <span className="text-red-500">*</span>
                    </h4>
                    <div className="flex flex-col space-y-4">
                      <div className="w-full">
                        <input
                          type="text"
                          name="pre_street_address1"
                          id="pre_street_address1"
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <label
                          htmlFor="pre_street_address1"
                          className="text-sm text-gray-600"
                        >
                          Street Address 1
                        </label>
                      </div>
                      <div className="w-full">
                        <input
                          type="text"
                          name="pre_street_address2"
                          id="pre_street_address2"
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <label
                          htmlFor="pre_street_address2"
                          className="text-sm text-gray-600"
                        >
                          Street Address 2
                        </label>
                      </div>

                      <div className="flex space-x-4">
                        <div className="w-full">
                          <input
                            type="text"
                            name="pre_city"
                            id="pre_city"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <label
                            htmlFor="pre_city"
                            className="text-sm text-gray-600"
                          >
                            City
                          </label>
                        </div>

                        <div className="w-full">
                          <input
                            type="text"
                            name="pre_town"
                            id="pre_town"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <label
                            htmlFor="pre_town"
                            className="text-sm text-gray-600"
                          >
                            Town / Suburb
                          </label>
                        </div>

                        <div className="w-full">
                          <input
                            type="text"
                            name="pre_postal_code"
                            id="pre_postal_code"
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <label
                            htmlFor="pre_postal_code"
                            className="text-sm text-gray-600"
                          >
                            Postal Code
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <h2 className="my-[65px]">
                    <strong>2.</strong> EMPLOYER OR RECRUITMENT AGENCY DETAILS
                  </h2>

                  <h4 className="top-title text-lg mt-4 font-medium text-gray-800 mb-4">
                    Organization Name:
                  </h4>
                  <div className="last-name-area drf-single-input-area flex-1">
                    <input
                      type="text"
                      name="pre_org_name"
                      id="pre_org_name"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <h4 className="top-title text-lg mt-4 font-medium text-gray-800 mb-4">
                    Contact Person’s Name:
                  </h4>
                  <div className="last-name-area drf-single-input-area flex-1">
                    <input
                      type="text"
                      name="pre_contact_name"
                      id="pre_contact_name"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <h4 className="top-title text-lg mt-4 font-medium text-gray-800 mb-4">
                    Contact Phone Number:
                  </h4>
                  <div className="last-name-area drf-single-input-area flex-1">
                    <input
                      type="text"
                      name="pre_contact_phone"
                      id="pre_contact_phone"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <h4 className="top-title text-lg mt-4 font-medium text-gray-800 mb-4">
                    Contact Email Address:
                  </h4>
                  <div className="last-name-area drf-single-input-area flex-1">
                    <input
                      type="text"
                      name="pre_contact_email"
                      id="pre_contact_email"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <h2 className="my-[65px]">
                    <strong>
                      PART B: CONSENT FOR ACC TO RELEASE INFORMATION
                    </strong>
                  </h2>

                  <h2 className="my-[65px]">
                    <strong>3. JOB APPLICANT’S CONSENT AND SIGNATURE</strong>
                  </h2>
                  <p>
                    I authorise ACC to release my ACC claims history to the
                    employer or recruitment agency named in Part A:2, and
                    understand that I will be sent a copy to the postal address
                    marked in Part A:1.
                  </p>

                  <h4 className="top-title text-lg mt-4 font-medium text-gray-800 mb-4">
                    (please tick)
                  </h4>
                  <div className="space-y-3">
                    {/* Option 1 */}
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="pre_consent"
                        id="pre_consent"
                        value="do_not_wish_to_receive_copy"
                        className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        if you do not wish to receive a copy of this information
                      </span>
                    </label>

                    {/* Option 2 */}
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="pre_consent"
                        id="pre_consent"
                        value="pre-employment-claims"
                        className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        if you have received or consented to a Pre-employment
                        claims injury history in the last 6 months
                      </span>
                    </label>
                  </div>
                  <p className="mt-[50px]">
                    I understand that this information will only be used to
                    decide whether I can carry out the job safely.
                  </p>

                  <p className="mt-[50px]">I understand I have the right:</p>

                  <ul>
                    <li></li>
                  </ul>

                  <ul className="list-disc list-inside space-y-1 pl-4 mt-4">
                    <li>
                      to see and correct this information under the Privacy Act
                      2020
                    </li>
                    <li>
                      that the employer or recruitment agency will use this
                      information responsibly, and comply with the Privacy Act
                      2020, Health Information Privacy Code 2020 and the Human
                      Rights Act 1993
                    </li>
                    <li>
                      that the employer or recruitment agency will destroy the
                      information once the job application process is complete
                    </li>
                  </ul>
                  <p className="mt-[100px]">Job applicant’s signature</p>

                  <div className="mt-[100px]">
                    <div className="w-[400px]">
                      <label>
                        Signature<span className="text-red-600">*</span>
                      </label>
                      <div className="mt-4 relative w-[400px] h-[200px]">
                        <SignatureCanvas
                          ref={sigAccCheck}
                          penColor="black"
                          onBegin={() => handleBegin("accCheck")}
                          onEnd={() => handleEnd("accCheck")}
                          canvasProps={{
                            width: 400,
                            height: 200,
                            className:
                              "signature-canvas bg-gray-200 border border-gray-300 relative",
                          }}
                        />

                        {!hasSignedAccCheck && (
                          <img
                            src={signatureImage}
                            alt="Sign here"
                            className="absolute inset-0 m-auto opacity-40 pointer-events-none w-[500px] h-auto"
                          />
                        )}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleAccCheck}
                          className="mt-4 px-4 py-2 text-sm font-medium text-white bg-gray-500 rounded-sm hover:bg-gray-600"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Dates
                    </h4>
                    <input
                      type="date"
                      name="pre_date"
                      id="pre_date"
                      required
                      className="w-sm px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </AccordionDropdown>
              )}

            {currentForm.sections &&
              Array.isArray(currentForm.sections) &&
              currentForm?.sections?.includes("acceptance_and_signatory") && (
                <AccordionDropdown
                  title="Continue to Acceptance and Signatory"
                  required
                >
                  <h2 className="mt-[20px] font-bold text-2xl">
                    Your authority to release information
                  </h2>
                  <hr className="my-[100px]" />
                  <p className="mt-[100px] font-medium">
                    Please tick the boxes below if you agree{" "}
                    <span className="text-red-600">*</span>
                  </p>
                  <div className="space-y-4 mt-[40px]">
                    {/* 1 */}
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        name="accept_consents"
                        id="accept_consents"
                        value="criminal_records"
                        className="mt-1 h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        I authorise the Criminal Records Unit, Ministry of
                        Justice, to provide me with the details of any criminal
                        convictions I may have which are held on the Ministry of
                        Justice's computer system.
                      </span>
                    </label>

                    {/* 2 */}
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        name="accept_consents"
                        id="accept_consents"
                        value="references"
                        className="mt-1 h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        DRIVE Recruitment Ltd (DRIVE) will contact the referees
                        you have listed to obtain references. DRIVE will also
                        gather and maintain personal information related to your
                        application in a confidential manner. By ticking this
                        box and signing below, you consent to DRIVE and its
                        affiliates collecting this information. You confirm that
                        all details provided are accurate and truthful.
                        Additionally, you agree to allow DRIVE to refer you to
                        their clients for potential employment opportunities and
                        understand that you will not independently seek
                        employment with DRIVE's clients.
                      </span>
                    </label>

                    {/* 3 */}
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        name="accept_consents"
                        id="accept_consents"
                        value="driver_check"
                        className="mt-1 h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        By ticking this box & signing below, you give DRIVE and
                        its associate’s permission to access your driving
                        history by performing a driver check.
                      </span>
                    </label>

                    {/* 4 */}
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        name="accept_consents"
                        id="accept_consents"
                        value="criminal_record_check"
                        className="mt-1 h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        By ticking this box & signing below, you give DRIVE and
                        its associate’s permission to complete a Ministry of
                        Justice criminal record check.
                      </span>
                    </label>

                    {/* 5 */}
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        name="accept_consents"
                        id="accept_consents"
                        value="withdraw_consent"
                        className="mt-1 h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        I acknowledge that I can withdraw my consent or request
                        to access, correct, or delete my information at any
                        time.
                      </span>
                    </label>

                    {/* 6 */}
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        name="accept_consents"
                        id="accept_consents"
                        value="accurate_information"
                        className="mt-1 h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        I confirm that the information provided in this form is
                        accurate and complete to the best of my knowledge.
                      </span>
                    </label>

                    {/* 7 */}
                    <label className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        name="accept_consents"
                        id="accept_consents"
                        value="consent_use"
                        className="mt-1 h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">
                        I consent to my information being used as described
                        above.
                      </span>
                    </label>
                  </div>
                  <div className="mt-[100px]">
                    <div className="w-[400px]">
                      <label>
                        Signature<span className="text-red-600">*</span>
                      </label>
                      <div className="mt-4 relative w-[400px] h-[200px]">
                        <SignatureCanvas
                          ref={sigAcceptAuthority}
                          penColor="black"
                          onBegin={() => handleBegin("acceptAuthority")}
                          onEnd={() => handleEnd("acceptAuthority")}
                          canvasProps={{
                            width: 400,
                            height: 200,
                            className:
                              "signature-canvas bg-gray-200 border border-gray-300 relative ",
                          }}
                        />

                        {!hasSignAcceptAuthority && (
                          <img
                            src={signatureImage}
                            alt="Sign here"
                            className="absolute inset-0 m-auto opacity-40 pointer-events-none w-[500px] h-auto"
                          />
                        )}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleSigAcceptAuthority}
                          className="mt-4 px-4 py-2 text-sm font-medium text-white bg-gray-500 rounded-sm hover:bg-gray-600"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="number-area-code drf-single-input-area flex-1 mt-6">
                    <h4 className="top-title text-lg font-medium text-gray-800 mb-4">
                      Dates
                    </h4>
                    <input
                      type="date"
                      name="accept_date"
                      id="accept_date"
                      required
                      className="w-sm px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </AccordionDropdown>
              )}

            {currentForm.sections &&
              Array.isArray(currentForm.sections) &&
              currentForm?.sections?.includes("license_qualification_invoicing") && (
                <AccordionDropdown
                  title="License, Qualifications and Invoicing"
                  required
                >
                  <>
                    <h2 className="mt-[20px] font-bold text-2xl">
                      License, Qualifications and Invoicing
                    </h2>

                    <p className="mt-4 font-medium text-gray-800">
                      Attach licences/qualifications and a copy of your indemnity insurance.
                      You can:
                      <br />
                      • upload both, or<br />
                      • write both, or<br />
                      • upload one and write one.
                    </p>

                    {/* Licences / Qualifications */}
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                          Licences / Qualifications
                        </h3>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Describe your licences / qualifications
                        </label>
                        <textarea
                          name="ic_licences_text"
                          id="ic_licences_text"
                          rows={4}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="List any relevant licences or qualifications you hold"
                        />

                        <label className="block text-sm font-medium text-gray-700 mt-4 mb-1">
                          Upload licence / qualification documents
                        </label>
                        <input
                          type="file"
                          name="ic_licences_upload"
                          id="ic_licences_upload"
                          multiple
                          className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
                        />
                      </div>

                      {/* Indemnity Insurance */}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                          Indemnity Insurance
                        </h3>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Describe your indemnity insurance
                        </label>
                        <textarea
                          name="ic_insurance_text"
                          id="ic_insurance_text"
                          rows={4}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="Insurer name, policy number, coverage, expiry date, etc."
                        />

                        <label className="block text-sm font-medium text-gray-700 mt-4 mb-1">
                          Upload indemnity insurance document
                        </label>
                        <input
                          type="file"
                          name="ic_insurance_upload"
                          id="ic_insurance_upload"
                          multiple
                          className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
                        />
                      </div>
                      {/* Invoicing / Withholding Tax */}

                    </div>
                    <div className="mt-8">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">
                        Invoicing &amp; Withholding Tax
                      </h3>
                      <p className="text-gray-800 mb-4 font-medium">
                        Do you want to let Drive Payroll handle paying your withholding tax,
                        or will you be invoicing on a weekly basis?
                        <span className="text-red-600">*</span>
                      </p>

                      <div className="space-y-3">
                        <label className="flex items-start space-x-3">
                          <input
                            type="radio"
                            name="ic_withholding_tax"
                            id="ic_withholding_tax_yes"
                            value="yes"
                            required
                            className="mt-1 h-5 w-5 text-indigo-600 border-gray-300 rounded-full focus:ring-indigo-500"
                          />
                          <span className="text-gray-700">
                            Yes – let Drive Payroll handle paying my withholding tax.
                          </span>
                        </label>

                        <label className="flex items-start space-x-3">
                          <input
                            type="radio"
                            name="ic_withholding_tax"
                            id="ic_withholding_tax_no"
                            value="no"
                            className="mt-1 h-5 w-5 text-indigo-600 border-gray-300 rounded-full focus:ring-indigo-500"
                          />
                          <span className="text-gray-700">
                            No – I will invoice on a weekly basis.
                          </span>
                        </label>
                      </div>
                    </div>
                  </>

                </AccordionDropdown>
              )}

            <hr className="mt-[50px] mb-[20px]" />
            {/* Submit Button */}
            <div className="drf-form-buttons-area mt-8">
              <button
                type="submit"
                className="w-full py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Submit
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormSubmission;
