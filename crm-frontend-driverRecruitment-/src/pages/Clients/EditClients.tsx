import PageMeta from '../../components/common/PageMeta'
import PageBreadcrumb from '../../components/common/PageBreadCrumb'
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import ComponentCard from '../../components/common/ComponentCard'
import Label from '../../components/form/Label'
import Input from '../../components/form/input/InputField'
import Select from '../../components/form/Select'
import DatePicker from '../../components/form/date-picker'
import ErrorContainer from '../../components/ui/errorBox/errorContainer'
import { updateClientWithFiles, fetchSingleClient, resetStatus } from '../../redux/features/client/slice'
import { useAppDispatch, useAppSelector } from '../../redux/hooks'
import { useNavigate,  useSearchParams } from 'react-router'
import FileUpload, { FileUploadRef } from '../../components/form/input/FileUpload'
import LoadingSpinner from '../../components/ui/loader/spinner'
import { fetchClientRoles } from '../../redux/features/role/slice'
import MultiSelectInputs from '../../components/form/form-elements/MultiSelectInputs'
import { ChevronLeftIcon } from '../../icons'
import { fetchClientIndustries } from '../../redux/features/clientIndustry/slice'

const EditClients = () => {
  const attachedDocumentsRef = useRef<FileUploadRef>(null)
  const [newAttachedDocuments, setNewAttachedDocuments] = useState<File[]>([])
  const [deletedDocumentIds, setDeletedDocumentIds] = useState<number[]>([])
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id')
  const [clientData, setClientData] = useState({
    company_name: '',
    include_in_roster: false,
    industry: [] as string[],
    status: '',
    website: '',
    roles: [] as string[],
    class: '',
    active_rolls: false,
    last_contacted: '',
    next_contact_date: '',
    notes: '',
    primary_contact_area: '',
    primary_contact_name: '',
    primary_contact_title: '',
    primary_contact_phone: '',
    primary_contact_email: '',
    primary_contact_address: '',
    secondary_contact_area: '',
    secondary_contact_name: '',
    secondary_contact_title: '',
    secondary_contact_phone: '',
    secondary_contact_email: '',
    secondary_contact_address: '',
    item_type: '',
    path: '',
  });


  const dispatch = useAppDispatch()
  const { postError, postStatus, currentClient, status } = useAppSelector((s) => s.client)
    // const { roles: roleList, status: roleStatus, error: roleError } = useAppSelector((s) => s.role);
    const {industry,status:industryStatus , error:industryError} = useAppSelector(s => s.clientIndustry)

    const navigate = useNavigate()

    
const industryOptions = industry.map(industry => ({
    value: industry.id.toString(),
  label: industry.name,
}))
const statusOptions = [
  { value: 'contact', label: 'Contact' },
  { value: 'currently_supplying', label: 'Currently Supplying' },
  { value: 'not_using_agency', label: 'Not Using Agency' },
  { value: 'prospect', label: 'Prospect' },
  { value: 'supplied_past_6_months', label: 'Supplied in Past 6 Months' },
];
  // useEffect(() => {
  //   if (id) {
  //     dispatch(fetchSingleClient(parseInt(id)))
  //   }
  // }, [id, dispatch])

  useEffect(() => {
    if (currentClient && currentClient.id === parseInt(id || '0')) {
      setClientData({
        company_name: currentClient.company_name || '',
        include_in_roster: Boolean(currentClient.include_in_roster),
        industry: [] as string[],
        status: currentClient.status || '',
        website: currentClient.website || '',
        roles: currentClient.roles?.map((r: any) => r.id.toString()) || [],
        class: currentClient.class || '',
        active_rolls: Boolean(Number(currentClient.active_rolls)),
        last_contacted: currentClient.last_contacted || '',
        next_contact_date: currentClient.next_contact_date || '',
        notes: currentClient.notes || '',
        primary_contact_area: currentClient.primary_contact_area || '',
        primary_contact_name: currentClient.primary_contact_name || '',
        primary_contact_title: currentClient.primary_contact_title || '',
        primary_contact_phone: currentClient.primary_contact_phone || '',
        primary_contact_email: currentClient.primary_contact_email || '',
        primary_contact_address: currentClient.primary_contact_address || '',
        secondary_contact_area: currentClient.secondary_contact_area || '',
        secondary_contact_name: currentClient.secondary_contact_name || '',
        secondary_contact_title: currentClient.secondary_contact_title || '',
        secondary_contact_phone: currentClient.secondary_contact_phone || '',
        secondary_contact_email: currentClient.secondary_contact_email || '',
        secondary_contact_address: currentClient.secondary_contact_address || '',
        item_type: currentClient.item_type || '',
        path: currentClient.path || '',
      });
    }
  }, [currentClient, id]);

  useEffect(() => {
    dispatch(resetStatus());
    if (id) {
      dispatch(fetchSingleClient(parseInt(id)));
      dispatch(fetchClientRoles());
      dispatch(fetchClientIndustries());
    }
  }, [id, dispatch]);


  useEffect(() => {
    if (postStatus === 'succeeded') {
      navigate(`/clients/view?id=${id}`)
      dispatch(resetStatus())
    }
  }, [postStatus, navigate, dispatch])





  const areaOptions = [
    { value: 'hr', label: 'Human Resources' },
    { value: 'operations', label: 'Operations' },
    { value: 'management', label: 'Management' },
  ]

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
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
  const handleMultiSelectChange = (name: string, values: string[]) => {
    setClientData((prev) => ({
      ...prev,
      [name]: values,
    }));
  };

  const handleNewDocsChange = (files: FileList | null) => {
    if (!files) return
    setNewAttachedDocuments((prev) => [...prev, ...Array.from(files)])
  }

  const removeNewDoc = (index: number) => {
    const next = newAttachedDocuments.filter((_, i) => i !== index)
    setNewAttachedDocuments(next)
    if (next.length === 0) {
      attachedDocumentsRef.current?.reset()
    }
  }

  const markExistingDocDeleted = (docId: number) => {
    setDeletedDocumentIds((prev) => prev.includes(docId) ? prev : [...prev, docId])
  }

  const backendBase = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/+$/, '')
  const isImageType = (mime?: string, name?: string) => {
    if (mime && mime.startsWith('image/')) return true
    const ext = (name || '').toLowerCase()
    return ext.endsWith('.jpg') || ext.endsWith('.jpeg') || ext.endsWith('.png') || ext.endsWith('.gif') || ext.endsWith('.webp')
  }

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

    const formData = new FormData()
    formData.append('include_in_roster', clientData.include_in_roster ? '1' : '0')
    clientData.industry.forEach((id) => formData.append('industry_list_ids[]', id))
    formData.append('status', clientData.status)
    if (clientData.website) formData.append('website', clientData.website)
    clientData.roles.forEach((id) => formData.append('role_list_ids[]', id))
    if (clientData.class) formData.append('class', clientData.class)
    formData.append('active_rolls', clientData.active_rolls ? '1' : '0')
    const lastContacted = formatDateField(clientData.last_contacted)
    if (lastContacted) formData.append('last_contacted', lastContacted)
    const nextContactDate = formatDateField(clientData.next_contact_date)
    if (nextContactDate) formData.append('next_contact_date', nextContactDate)
    if (clientData.notes) formData.append('notes', clientData.notes)
    if (clientData.primary_contact_area) formData.append('primary_contact_area', clientData.primary_contact_area)
    if (clientData.primary_contact_name) formData.append('primary_contact_name', clientData.primary_contact_name)
    if (clientData.primary_contact_title) formData.append('primary_contact_title', clientData.primary_contact_title)
    if (clientData.primary_contact_phone) formData.append('primary_contact_phone', clientData.primary_contact_phone)
    if (clientData.primary_contact_email) formData.append('primary_contact_email', clientData.primary_contact_email)
    if (clientData.primary_contact_address) formData.append('primary_contact_address', clientData.primary_contact_address)
    if (clientData.secondary_contact_area) formData.append('secondary_contact_area', clientData.secondary_contact_area)
    if (clientData.secondary_contact_name) formData.append('secondary_contact_name', clientData.secondary_contact_name)
    if (clientData.secondary_contact_title) formData.append('secondary_contact_title', clientData.secondary_contact_title)
    if (clientData.secondary_contact_phone) formData.append('secondary_contact_phone', clientData.secondary_contact_phone)
    if (clientData.secondary_contact_email) formData.append('secondary_contact_email', clientData.secondary_contact_email)
    if (clientData.secondary_contact_address) formData.append('secondary_contact_address', clientData.secondary_contact_address)

    newAttachedDocuments.forEach((file) => formData.append('attached_documents[]', file))
    deletedDocumentIds.forEach((id) => formData.append('deleted_document_ids[]', String(id)))

    if (id) {
      dispatch(updateClientWithFiles({ id: parseInt(id), formData }))
    }
  };
  // const roleOptions = roleList.map((role) => ({
  //   value: role.id.toString(),
  //   label: role.name,
  // }));

  
  if (status === 'loading') {
    return <LoadingSpinner size="lg" />
  }

  if (!currentClient && status === 'failed') {
    return <ErrorContainer error="Failed to load client data" />
  }

  return (
    <div>
      <PageMeta
        title="Edit Client"
        description="Driver Recruitment NZ"
      />
      <PageBreadcrumb pageTitle="Edit Client" />
            <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            >
            <ChevronLeftIcon className="size-5" />
            Back to List
            </button>
      <ErrorContainer error={postError} />
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 mt-4">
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
                    disabled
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
                  <span >Include in Roster</span>
                </div>
                
                <div>
                    <Label>Industry</Label>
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
                    rows={3}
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
                <Label htmlFor="newRole">Role Name</Label>
                <div>
                  {roleStatus === 'loading' && <p>Loading roles...</p>}
              {roleStatus === 'succeeded' && (
                <MultiSelectInputs
                  label="Roles"
                  name="roles"
                  options={roleOptions}
                  selectedValues={clientData.roles}
                  onChange={handleMultiSelectChange}
                />
              )}
              {roleError === 'failed' && <p>{roleError}</p>}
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
                        <span >Active Rolls</span>
        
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
                
                   {currentClient?.jobs && currentClient.jobs.length > 0 && (
                  <ComponentCard title="Candidate Assigned To Job">
                    <ul className="list-disc list-inside space-y-1">
                      {currentClient.jobs.map((job: any, index: number) => (
                        <li key={index}>
                          {job.candidate?.name || 'No candidate assigned'}
                        </li>
                      ))}
                    </ul>
                  </ComponentCard>
                )}

             {/* Attached Documents */}
            <ComponentCard title="Attached Documents">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="attached_documents">Upload Document</Label>
                  <FileUpload
                    ref={attachedDocumentsRef}
                    id="attached_documents"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.eml"
                    onChange={handleNewDocsChange}
                    multiple
                    hideFileList={true}
                    hideFileName={true}
                  />
                </div>

                {newAttachedDocuments.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      {newAttachedDocuments.length} {newAttachedDocuments.length === 1 ? 'file' : 'files'} selected
                    </p>
                    <div className="space-y-2">
                      {newAttachedDocuments.map((file, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-dark-700 rounded">
                          <span className="text-sm flex-1">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => removeNewDoc(index)}
                            className="px-2 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Existing documents */}
                {Array.isArray((currentClient as any)?.documents) && (
                  <div className="mt-4 space-y-2">
                    {((currentClient as any).documents as any[])
                      .filter((doc: any) => !deletedDocumentIds.includes(doc.id))
                      .map((doc: any) => {
                        const url = `${backendBase}/storage/${doc.file_path}`
                        const isImg = isImageType(doc.file_type, doc.original_name)
                        return (
                          <div key={doc.id} className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-dark-700 rounded">
                            {isImg ? (
                              <img src={url} alt={doc.original_name || 'document'} className="w-12 h-12 object-cover rounded" />
                            ) : (
                              <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-600 underline">
                                Download {doc.original_name || 'file'}
                              </a>
                            )}
                            <div className="flex-1" />
                            <button
                              type="button"
                              onClick={() => markExistingDocDeleted(doc.id)}
                              className="px-2 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                            >
                              Delete
                            </button>
                          </div>
                        )
                      })}
                  </div>
                )}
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
            <div className="flex flex-col sm:flex-row justify-end gap-4 mt-6">
                <button
              onClick={() => navigate(-1)}
              className="px-5 py-3 text-sm font-medium text-white bg-gray-500 hover:bg-gray-600 transition rounded-lg shadow-md"
            >
              Back to List
            </button>
              <button 
                type="submit"
                className="px-5 py-3 flex gap-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 transition rounded-lg shadow-md"
              >
                {postStatus === 'loading' && <LoadingSpinner size="sm" />}
                <span>{postStatus === 'loading' ? 'Updating client' : 'Update client'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

export default EditClients