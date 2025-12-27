import PageMeta from '../../components/common/PageMeta'
import PageBreadcrumb from '../../components/common/PageBreadCrumb'
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import ComponentCard from '../../components/common/ComponentCard'
import Label from '../../components/form/Label'
import Input from '../../components/form/input/InputField'
import Select from '../../components/form/Select'
import DatePicker from '../../components/form/date-picker'
import ErrorContainer from '../../components/ui/errorBox/errorContainer'
import { bulkImportClients, postClientsWithFiles, resetStatus } from '../../redux/features/client/slice'

import { useAppDispatch, useAppSelector } from '../../redux/hooks'
import { useNavigate } from 'react-router'
import LoadingSpinner from '../../components/ui/loader/spinner'
import { fetchClientRoles } from '../../redux/features/role/slice'
import MultiSelectInputs from '../../components/form/form-elements/MultiSelectInputs'
import { Modal } from '../../components/ui/modal'
import { AlertCircle } from 'react-feather'
import { fetchClientIndustries, postClientIndustry } from '../../redux/features/clientIndustry/slice'
import { ChevronLeftIcon } from '../../icons'
import FileUpload, { FileUploadRef } from '../../components/form/input/FileUpload'


const AddClients = () => {
  const attachedDocumentsRef = useRef<FileUploadRef>(null);
  const [attachedDocument, setAttachedDocument] = useState<File[]>([]);
  const [clientData, setClientData] = useState({
    // Company Information
    company_name: '',
    include_in_roster: false,
    industry: [] as string[],
    status: '',
    website: '',

    // Classification
    roles: [] as string[],
    class: '',
    active_rolls: false,

    // Contact Tracking
    last_contacted: '',
    next_contact_date: '',
    notes: '',

    // Primary Contact
    primary_contact_area: '',
    primary_contact_name: '',
    primary_contact_title: '',
    primary_contact_phone: '',
    primary_contact_email: '',
    primary_contact_address: '',

    // Secondary Contact
    secondary_contact_area: '',
    secondary_contact_name: '',
    secondary_contact_title: '',
    secondary_contact_phone: '',
    secondary_contact_email: '',
    secondary_contact_address: '',

    // Metadata
    item_type: '',
    path: ''
  })

  // const [showCreateRoleModal, setShowCreateRoleModal] = useState(false)
  const [showIndustryModal, setShowIndustryModal] = useState(false)
  // const [newRoleName, setNewRoleName] = useState('')
  const [newIndustryName, setNewIndustryName] = useState('')
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);


  const dispatch = useAppDispatch()
  const { postError, postStatus, bulkImportStatus,
    bulkImportError,
    bulkImportResult,
    validationErrors } = useAppSelector((s) => s.client)
  //  const {roles,postError:postRoleError,postStatus: postRoleStatus} = useAppSelector(s => s.role)
  const { industry, status: industryStatus, error: industryError, postError: postIndustryError, postStatus: postIndustryStatus } = useAppSelector(s => s.clientIndustry)

  const navigate = useNavigate()
  useEffect(() => {
    dispatch(resetStatus())
  }, [dispatch])
  useEffect(() => {
    if (postStatus === 'succeeded') {
      navigate('/clients')
      dispatch(resetStatus())
    }
  }, [postStatus, navigate, dispatch])

  const handleIndustryCreate = () => {
    dispatch(postClientIndustry({ name: newIndustryName }))
      .unwrap()
      .then(() => {
        dispatch(fetchClientIndustries())
        setShowIndustryModal(false)
        setNewIndustryName('')
      })
      .catch((err) => {
        console.error("Error creating industry:", err)
      })
  }

  useEffect(() => {
    dispatch(fetchClientRoles())
    dispatch(fetchClientIndustries())
  }, [dispatch])


  // const industryOptions = [
  //   { value: 'transport', label: 'Transport' },
  //   { value: 'logistics', label: 'Logistics' },
  //   { value: 'construction', label: 'Construction' },
  //   { value: 'manufacturing', label: 'Manufacturing' },
  //   { value: 'retail', label: 'Retail' },
  // ]



  // const roleOptions = roles.map(role => ({
  //   value: role.id.toString(),
  //   label: role.name,
  // }))

  const industryOptions = industry.map(industry => ({
    value: industry.id.toString(),
    label: industry.name,
  }))


  const areaOptions = [
    { value: 'hr', label: 'Human Resources' },
    { value: 'operations', label: 'Operations' },
    { value: 'management', label: 'Management' },
  ]
  console.log(validationErrors,'validationErrors');

  // Debug logging to help identify issues
  console.log('postError:', postError);
  console.log('validationErrors:', validationErrors);
  console.log('postStatus:', postStatus);

  let clientErrorsContent = null;
  
  try {
    if (validationErrors && typeof validationErrors === 'object') {
      clientErrorsContent = (
        <div>
          <div>{postError}</div>
          <ul className="mt-2 list-disc pl-5">
            {Object.entries(validationErrors).flatMap(([field, msgs]) =>
              msgs.map((m, i) => <li key={`${field}-${i}`}>{m}</li>)
            )}
          </ul>
        </div>
      );
    } else if (postError && typeof postError === 'string') {
      clientErrorsContent = postError;
    }
  } catch (error) {
    console.error('Error creating error content:', error);
    clientErrorsContent = 'An error occurred while displaying error messages.';
  }


  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked;
    setClientData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setClientData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleDateChange = (name: string, date: Date[]) => {
    setClientData(prev => ({
      ...prev,
      [name]: date
    }))
  }

  const statusOptions = [
    { value: 'contact', label: 'Contact' },
    { value: 'currently_supplying', label: 'Currently Supplying' },
    { value: 'not_using_agency', label: 'Not Using Agency' },
    { value: 'prospect', label: 'Active' },
    { value: 'supplied_past_6_months', label: 'Supplied in Past 6 Months' },
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const formatDateField = (dateField: any): string | null => {
      if (!dateField) return null;
      if (Array.isArray(dateField) && dateField.length > 0 && dateField[0] instanceof Date) {
        return dateField[0].toISOString().split('T')[0];
      }
      if (dateField instanceof Date) {
        return dateField.toISOString().split('T')[0];
      }
      return dateField;
    };

    const formData = new FormData();

    formData.append('company_name', clientData.company_name);
    formData.append('include_in_roster', clientData.include_in_roster ? '1' : '0');
    clientData.industry.forEach((id) => formData.append('industry_list_ids[]', id));
    formData.append('status', clientData.status);
    if (clientData.website) formData.append('website', clientData.website);
    clientData.roles.forEach((id) => formData.append('role_list_ids[]', id));
    if (clientData.class) formData.append('class', clientData.class);
    formData.append('active_rolls', clientData.active_rolls ? '1' : '0');
    const lastContacted = formatDateField(clientData.last_contacted);
    if (lastContacted) formData.append('last_contacted', lastContacted);
    const nextContactDate = formatDateField(clientData.next_contact_date);
    if (nextContactDate) formData.append('next_contact_date', nextContactDate);
    if (clientData.notes) formData.append('notes', clientData.notes);

    if (clientData.primary_contact_area) formData.append('primary_contact_area', clientData.primary_contact_area);
    if (clientData.primary_contact_name) formData.append('primary_contact_name', clientData.primary_contact_name);
    if (clientData.primary_contact_title) formData.append('primary_contact_title', clientData.primary_contact_title);
    if (clientData.primary_contact_phone) formData.append('primary_contact_phone', clientData.primary_contact_phone);
    if (clientData.primary_contact_email) formData.append('primary_contact_email', clientData.primary_contact_email);
    if (clientData.primary_contact_address) formData.append('primary_contact_address', clientData.primary_contact_address);

    if (clientData.secondary_contact_area) formData.append('secondary_contact_area', clientData.secondary_contact_area);
    if (clientData.secondary_contact_name) formData.append('secondary_contact_name', clientData.secondary_contact_name);
    if (clientData.secondary_contact_title) formData.append('secondary_contact_title', clientData.secondary_contact_title);
    if (clientData.secondary_contact_phone) formData.append('secondary_contact_phone', clientData.secondary_contact_phone);
    if (clientData.secondary_contact_email) formData.append('secondary_contact_email', clientData.secondary_contact_email);
    if (clientData.secondary_contact_address) formData.append('secondary_contact_address', clientData.secondary_contact_address);

    attachedDocument.forEach((file) => {
      formData.append('attached_documents[]', file);
    });

    if (clientData.item_type) formData.append('item_type', clientData.item_type);
    if (clientData.path) formData.append('path', clientData.path);

    dispatch(postClientsWithFiles(formData));
  };

  const handleMultiSelectChange = (name: string, values: string[]) => {
    setClientData(prev => ({
      ...prev,
      [name]: values
    }))
  }
  // const handleCreateRoleModel = () =>{
  //   setShowCreateRoleModal(true)
  // }


  const handleIndustryModel = () => {
    setShowIndustryModal(true)
  }
  // const handleRoleCreate = () =>{
  //  dispatch(postClientRole({ name: newRoleName }))
  //           .unwrap()
  //           .then(() => {
  //             dispatch(fetchClientRoles())
  //             setShowCreateRoleModal(false)
  //             setNewRoleName('')
  //           })
  //           .catch((err) => {
  //             console.error("Error creating role:", err)
  //           })
  // }
  useEffect(() => {
    if (bulkImportStatus === 'succeeded') {
      // Optionally close the modal after a delay
      const timer = setTimeout(() => {
        setShowBulkImportModal(false);
        setSelectedFile(null);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [bulkImportStatus]);
  const handleBulkImport = (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('duplicate_handling', 'error')
    dispatch(bulkImportClients(formData));
  };

  const handleFileChange = (name: string, files: FileList | null) => {
    if (!files) return;

    switch (name) {
      case "attached_documents":
        setAttachedDocument((prev) => [...prev, ...Array.from(files)]);
        break;
      default:
        console.warn(`Unhandled file upload case: ${name}`);
    }
  };

  console.log('attachedDocument', attachedDocument);

  return (
    <div>
      <PageMeta
        title="Add Clients"
        description="Driver Recruitment NZ"
      />
      <PageBreadcrumb pageTitle="Add Clients" />
      <ErrorContainer error={clientErrorsContent} />
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ChevronLeftIcon className="w-5 h-5 mr-1" />
        Back to List
      </button>
      <div className='flex justify-end mb-5'>
        <button
          type="button"
          className="px-2 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 capitalize flex items-center"
          onClick={() => setShowBulkImportModal(true)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 7.5h-.75A2.25 2.25 0 0 0 4.5 9.75v7.5a2.25 2.25 0 0 0 2.25 2.25h7.5a2.25 2.25 0 0 0 2.25-2.25v-7.5a2.25 2.25 0 0 0-2.25-2.25h-.75m0-3-3-3m0 0-3 3m3-3v11.25m6-2.25h.75a2.25 2.25 0 0 1 2.25 2.25v7.5a2.25 2.25 0 0 1-2.25 2.25h-7.5a2.25 2.25 0 0 1-2.25-2.25v-.75" />
          </svg>
          Upload Bulk Candidate
        </button>
      </div>
      {showIndustryModal && (
        <Modal
          isOpen={showIndustryModal}
          onClose={() => setShowIndustryModal(false)}
          className="max-w-md"
        >

          <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-6 w-full">

            <h2 className="text-lg font-semibold mb-4">Create New Industry</h2>
            {postIndustryError && (
              <div className="flex items-start space-x-3 p-4 mb-6 bg-red-50 border-l-4 border-red-500 rounded-r-lg dark:bg-red-900/20 dark:border-red-400">
                <AlertCircle className="flex-shrink-0 w-6 h-6 text-red-500 dark:text-red-400" />
                <p className="text-sm font-medium text-red-700 dark:text-red-300">
                  {postIndustryError}
                </p>
              </div>
            )}
            <Label htmlFor="newIndustry">Industry Name</Label>
            <Input
              id="newIndustry"
              value={newIndustryName}
              onChange={(e) => setNewIndustryName(e.target.value)}
              placeholder="Enter industry name"
            />

            <div className="mt-4 flex justify-end gap-2">
              <button
                className="px-4 py-2 rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
                onClick={() => setShowIndustryModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-brand-500 text-white hover:bg-brand-600"
                onClick={
                  handleIndustryCreate
                }
              >
                <span>{postIndustryStatus === 'loading' ? 'Adding industry' : 'Add industry'}</span>
              </button>
            </div>
          </div>
        </Modal>

      )}

      {showBulkImportModal && (
        <Modal isOpen onClose={() => setShowBulkImportModal(false)} className="max-w-md">
          <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Bulk Import Candidates</h2>

            {bulkImportError && (
              <div className="p-4 mb-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                {bulkImportError}

              </div>
            )}

            {bulkImportStatus === 'succeeded' && bulkImportResult ? (
              <div className="mb-4 p-4 bg-green-50 border-l-4 border-green-500 rounded dark:bg-green-900/20">
                <p className="font-medium">Import completed successfully!</p>
                <p className="text-sm mt-1">
                  Successfully imported: {bulkImportResult.successCount} candidates
                </p>
                {bulkImportResult.errorCount > 0 && (
                  <p className="text-sm">
                    Failed to import: {bulkImportResult.errorCount} candidates
                  </p>
                )}
              </div>
            ) : (
              <>
                <Label htmlFor="bulkImport">Select CSV File</Label>
                <FileUpload
                  id="bulkImport"
                  accept=".csv,.xlsx,.xls"
                  onChange={(files) => {
                    if (files && files.length > 0) {
                      setSelectedFile(files[0]); // Take the first file if multiple are allowed
                      setFileError(null);
                    } else {
                      setSelectedFile(null);
                    }
                  }}
                  disabled={bulkImportStatus === 'loading'}
                  multiple={false} // Set to true if you want multiple files
                />
                {fileError && (
                  <p className="mt-1 text-sm text-red-500">{fileError}</p>
                )}

                <div className="flex justify-end gap-2 mt-4">
                  <button
                    className="px-4 py-2 rounded bg-gray-200"
                    onClick={() => {
                      setShowBulkImportModal(false);
                      setSelectedFile(null);
                      setFileError(null);
                    }}
                    disabled={bulkImportStatus === 'loading'}
                  >
                    Cancel
                  </button>
                  <button
                    className="px-4 py-2 rounded bg-brand-500 text-white"
                    onClick={() => {
                      if (!selectedFile) {
                        setFileError('Please select a file');
                        return;
                      }
                      handleBulkImport(selectedFile);
                    }}
                    disabled={bulkImportStatus === 'loading'}
                  >
                    {bulkImportStatus === 'loading' ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2 inline" />
                        Importing...
                      </>
                    ) : 'Import Candidates'}
                  </button>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}

      {/* {showCreateRoleModal && (
    <Modal
      isOpen={showCreateRoleModal} 
      onClose={() => setShowCreateRoleModal(false)}
      className="max-w-md"
>
  <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-6 w-full">
  
    <h2 className="text-lg font-semibold mb-4">Create New Role</h2>
            {postRoleError && (
                      <div className="flex items-start space-x-3 p-4 mb-6 bg-red-50 border-l-4 border-red-500 rounded-r-lg dark:bg-red-900/20 dark:border-red-400">
                        <AlertCircle className="flex-shrink-0 w-6 h-6 text-red-500 dark:text-red-400" />
                        <p className="text-sm font-medium text-red-700 dark:text-red-300">
                          {postRoleError}
                        </p>
                      </div>
                    )}
                <Label htmlFor="newRole">Role Name</Label>
                <Input
                  id="newRole"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="Enter role name"
                />

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    className="px-4 py-2 rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
                    onClick={() => setShowCreateRoleModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="px-4 py-2 rounded bg-brand-500 text-white hover:bg-brand-600"
                    onClick={
                      handleRoleCreate
                    }
                  >
                        <span>{postRoleStatus === 'loading' ? 'Adding role' : 'Add role'}</span>
                  </button>
                </div>
              </div>
            </Modal>
            
            )} */}
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Company Information */}
            <ComponentCard title="Company Information">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="company_name">Company Name*</Label>
                  <Input
                    type="text"
                    id="company_name"
                    name="company_name"
                    value={clientData.company_name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="include_in_roster"
                    name="include_in_roster"
                    checked={clientData.include_in_roster}
                    onChange={handleInputChange}
                    className="mr-2"
                  />
                  <span className='text-gray-700 dark:text-gray-400'>Include in Roster</span>
                </div>

                <div>
                  <div className='flex justify-between mb-2'>
                    <Label>Industry</Label>
                    <span
                      className="cursor-pointer text-sm text-brand-500"
                      onClick={handleIndustryModel}
                    >
                      +  Create New Industry
                    </span>
                  </div>

                  {industryStatus === 'loading' && <p>Loading industry...</p>}
                  {industryStatus === 'succeeded' && (
                    <MultiSelectInputs
                      label="Industry"
                      name="industry"
                      options={industryOptions}
                      selectedValues={clientData.industry}
                      onChange={handleMultiSelectChange}
                      entityType='industry'
                      showdelete={true}
                    />
                  )}
                  {industryStatus === 'failed' && <p>{industryError}</p>}
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    options={statusOptions}
                    defaultValue={clientData.status}
                    onChange={(value) => handleSelectChange('status', value)}
                    placeholder="Select status"
                  />
                </div>
                <div>
                  <Label htmlFor="primary_contact_address">Address</Label>
                  <textarea
                    id="primary_contact_address"
                    name="primary_contact_address"
                    value={clientData.primary_contact_address}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input
                    type="url"
                    id="website"
                    name="website"
                    value={clientData.website}
                    onChange={handleInputChange}
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            </ComponentCard>

            {/* Classification */}
            {/* <ComponentCard title="Classification">
          <div className="space-y-4">
            <div>
              <div className='flex justify-between mb-2'>
                <Label>Roles</Label>
           <span 
        className="bg-gray-100 text-gray-800 text-xs font-medium me-2 px-2.5 py-0.5 cursor-pointer rounded-full dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
        onClick={handleCreateRoleModel}
      >
        Create New Role
      </span>

              </div>
            
              {status === 'loading' && <p>Loading roles...</p>}
              {status === 'succeeded' && (
                <MultiSelectInputs
                  label="Roles"
                  name="roles"
                  options={roleOptions}
                  selectedValues={clientData.roles}
                  onChange={handleMultiSelectChange}
                />
              )}
              {status === 'failed' && <p>{error}</p>}
            </div>
            
            <div>
              <Label>Class</Label>
              <Input
                    type="text"
                    id="class"
                    name="class"
                    value={clientData.class}
                    onChange={handleInputChange}
                  
                  />
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="active_rolls"
                name="active_rolls"
                checked={clientData.active_rolls}
                onChange={handleInputChange}
                className="mr-2"
              />
              <span className='text-gray-700 dark:text-gray-400'>Active Rolls</span>
            </div>
          </div>
        </ComponentCard> */}

            {/* Contact Tracking */}
            <ComponentCard title="Contact Tracking">
              <div className="space-y-4">
                <div>
                  <Label>Last Contacted</Label>
                  <DatePicker
                    id="last_contacted"
                    defaultDate={clientData.last_contacted}
                    onChange={(date) => handleDateChange('last_contacted', date)}
                    placeholder="Select date"
                  />
                </div>

                <div>
                  <Label>Next Contact Date</Label>
                  <DatePicker
                    id="next_contact_date"
                    defaultDate={clientData.next_contact_date}
                    onChange={(date) => handleDateChange('next_contact_date', date)}
                    placeholder="Select date"
                  />
                </div>


                <Label htmlFor="attached_documents">Upload Document</Label>
                <FileUpload
                  ref={attachedDocumentsRef}
                  id="attached_documents"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.eml"
                  onChange={(files) =>
                    handleFileChange("attached_documents", files)
                  }
                  multiple
                  hideFileList={true}
                  hideFileName={true}
                />
                {attachedDocument.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      {attachedDocument.length} {attachedDocument.length === 1 ? 'file' : 'files'} selected
                    </p>
                    <div className="space-y-2">
                      {attachedDocument.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-dark-700 rounded"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                            className="w-6 h-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                            />
                          </svg>
                          <span className="text-sm flex-1">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const newDocuments = attachedDocument.filter((_, i) => i !== index);
                              setAttachedDocument(newDocuments);
                              // Only reset the input if all documents are removed
                              if (newDocuments.length === 0) {
                                attachedDocumentsRef.current?.reset();
                              }
                            }}
                            className="px-2 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={clientData.notes}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    rows={3}
                  />
                </div>
              </div>
            </ComponentCard>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Primary Contact */}
            <ComponentCard title="Primary Contact">
              <div className="space-y-4">
                <div>
                  <Label>Position</Label>
                  <Select
                    options={areaOptions}
                    defaultValue={clientData.primary_contact_area}
                    onChange={(value) => handleSelectChange('primary_contact_area', value)}
                    placeholder="Select position"
                  />
                </div>

                <div>
                  <Label htmlFor="primary_contact_name">Name</Label>
                  <Input
                    type="text"
                    id="primary_contact_name"
                    name="primary_contact_name"
                    value={clientData.primary_contact_name}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor="primary_contact_title">Title</Label>
                  <Input
                    type="text"
                    id="primary_contact_title"
                    name="primary_contact_title"
                    value={clientData.primary_contact_title}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor="primary_contact_phone">Phone</Label>
                  <Input
                    type="tel"
                    id="primary_contact_phone"
                    name="primary_contact_phone"
                    value={clientData.primary_contact_phone}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor="primary_contact_email">Email</Label>
                  <Input
                    type="email"
                    id="primary_contact_email"
                    name="primary_contact_email"
                    value={clientData.primary_contact_email}
                    onChange={handleInputChange}
                  />
                </div>

                {/* <div>
                  <Label htmlFor="primary_contact_address">Address</Label>
                  <textarea
                    id="primary_contact_address"
                    name="primary_contact_address"
                    value={clientData.primary_contact_address}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    rows={3}
                  />
                </div> */}
              </div>
            </ComponentCard>

            {/* Secondary Contact */}
            <ComponentCard title="Secondary Contact">
              <div className="space-y-4">
                <div>
                  <Label>Position</Label>
                  <Select
                    options={areaOptions}
                    defaultValue={clientData.secondary_contact_area}
                    onChange={(value) => handleSelectChange('secondary_contact_area', value)}
                    placeholder="Select position"
                  />
                </div>

                <div>
                  <Label htmlFor="secondary_contact_name">Name</Label>
                  <Input
                    type="text"
                    id="secondary_contact_name"
                    name="secondary_contact_name"
                    value={clientData.secondary_contact_name}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor="secondary_contact_title">Title</Label>
                  <Input
                    type="text"
                    id="secondary_contact_title"
                    name="secondary_contact_title"
                    value={clientData.secondary_contact_title}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor="secondary_contact_phone">Phone</Label>
                  <Input
                    type="tel"
                    id="secondary_contact_phone"
                    name="secondary_contact_phone"
                    value={clientData.secondary_contact_phone}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor="secondary_contact_email">Email</Label>
                  <Input
                    type="email"
                    id="secondary_contact_email"
                    name="secondary_contact_email"
                    value={clientData.secondary_contact_email}
                    onChange={handleInputChange}
                  />
                </div>

                {/* <div>
                  <Label htmlFor="secondary_contact_address">Address</Label>
                  <textarea
                    id="secondary_contact_address"
                    name="secondary_contact_address"
                    value={clientData.secondary_contact_address}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    rows={3}
                  />
                </div> */}
              </div>
            </ComponentCard>

            {/* Metadata */}
            {/* <ComponentCard title="Metadata">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="item_type">Item Type</Label>
                  <Input
                    type="text"
                    id="item_type"
                    name="item_type"
                    value={clientData.item_type}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div>
                  <Label htmlFor="path">Path</Label>
                  <Input
                    type="text"
                    id="path"
                    name="path"
                    value={clientData.path}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </ComponentCard> */}

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center justify-center  px-4 py-3 text-sm font-medium text-white transition rounded-lg bg-brand-500 shadow-theme-xs hover:bg-brand-600"
                disabled={postStatus === 'loading'}
              >
                {postStatus === 'loading' && <LoadingSpinner size="sm" className="mr-2" />}
                <span>{postStatus === 'loading' ? 'Adding client' : 'Add client'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

export default AddClients