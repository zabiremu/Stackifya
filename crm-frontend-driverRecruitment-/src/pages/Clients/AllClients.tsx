import PageMeta from '../../components/common/PageMeta'
import PageBreadcrumb from '../../components/common/PageBreadCrumb'
import ClientListTable from '../../components/tables/BasicTables/ClientListTable'
import Input from '../../components/form/input/InputField'
import Select from '../../components/form/Select'
import { useAppDispatch, useAppSelector } from '../../redux/hooks'
import { useEffect, useState } from 'react'
import { fetchClientRoles } from '../../redux/features/role/slice'
import { fetchClientIndustries } from '../../redux/features/clientIndustry/slice'

const AllClients = () => {
  const [searchTerm, setSearchTerm] = useState('')

  const [industryFilter, setIndustryFilter] = useState('')
   const [rosterFilter, setRosterFilter] = useState<string>('')
  const dispatch = useAppDispatch()


  const { industry, postStatus: postIndustryStatus } = useAppSelector(state => state.clientIndustry)

const rosterOptions: { value: string; label: string }[] = [
  { value: '1', label: 'Included in Roster' },
  { value: '0', label: 'Not Included in Roster' },
];

  useEffect(() => {
    dispatch(fetchClientRoles())
    dispatch(fetchClientIndustries())
  }, [dispatch])

  const handleResetFilters = () => {
   setSearchTerm('')
    setIndustryFilter('')
    setRosterFilter('')
    setRosterFilter('')
  }


  const industryOptions = industry.map(i => ({ value: i.name, label: i.name }))

  return (
    <>
      <PageMeta
        title="All Clients | Driver Recruitment NZ"
        description="Driver Recruitment NZ"
      />
      <PageBreadcrumb pageTitle="All Clients" />

      {/* Header with search and filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
             <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
                <div className="w-full md:w-1/3">
                    <Input
                        type="text"
                        placeholder="Search client..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-64"
                    />
                </div>
                
                <div className="flex flex-col md:flex-row gap-4 ml-4">
                  
                    <Select
              options={rosterOptions}
              defaultValue={rosterFilter}
              onChange={(value: string) => setRosterFilter(value)}
              placeholder="Roster Status"
              className="w-full md:w-48"
            />
                    
                  <Select
                  options={industryOptions}
                  defaultValue={industryFilter}
                  onChange={(value: string) => setIndustryFilter(value)}
                  placeholder={
                    postIndustryStatus === 'loading'
                      ? 'Loading industries...'
                      : postIndustryStatus === 'failed'
                      ? 'Failed to load industries'
                      : 'Select Industry'
                  }
                  className="w-full md:w-48"
                />
              {(searchTerm || industryFilter || rosterFilter) && (
              <button
                onClick={handleResetFilters}
                className="text-sm text-blue-600 hover:underline ml-2"
              >
                Reset Filter
              </button>
            )}
                </div>
            </div>
      </div>

      <div className="mt-6">
        <ClientListTable
          searchTerm={searchTerm}
          industryFilter={industryFilter}
          rosterFilter={rosterFilter}
        />
      </div>
    </>
  )
}

export default AllClients
