
import PageMeta from '../../components/common/PageMeta'
import PageBreadcrumb from '../../components/common/PageBreadCrumb'

import CandidateListTable from '../../components/tables/BasicTables/CandidateListTable'
import { useEffect, useState } from 'react'
import Input from '../../components/form/input/InputField'
import Select from '../../components/form/Select'
import { useAppDispatch, useAppSelector } from '../../redux/hooks'
import { fetchCandidateRoles } from '../../redux/features/candidate/role/slice'
import { fetchCandidateClasses } from '../../redux/features/candidate/class/slice'
import { fetchCandidateIndustries } from '../../redux/features/candidate/industry/slice'
import { fetchCandidateAreas } from '../../redux/features/candidate/area/slice'

const AllCandidate = () => {
    const [searchTerm, setSearchTerm ] = useState('')
    const [roleFilter, setRoleFilter] = useState('')
    const [classFilter, setClassFilter] = useState('')
    const [areaFilter, setAreaFilter] = useState('')
    const [industryFilter, setIndustryFilter] = useState('') 
    const [availabilityFilter, setAvailabilityFilter] = useState('') 
  const { roles,  postStatus: postRoleStatus } = useAppSelector(s => s.candidateRole);
  const { classes,  postStatus: postClassStatus } = useAppSelector(s => s.candidateClass);
  const { areas,  postStatus: postAreaStatus } = useAppSelector(s => s.candidateArea);
  const { industry, postStatus: postIndustryStatus } = useAppSelector(s => s.candidateIndustry);
const dispatch = useAppDispatch();

   const [rosterFilter, setRosterFilter] = useState<string>('')
  const roleOptions = roles.map(r => ({ value: r.name, label: r.name }));
  const classOptions = classes.map(c => ({ value: c.name, label: c.name }));
  const areaOptions = areas.map(a => ({ value: a.name, label: a.name }));
  const industryOptions = industry.map(i => ({ value: i.name, label: i.name }));

  const availabilityOptions = [
    { value: 'casual', label: 'Casual' },
    { value: 'do not use - please read notes', label: 'do not use - please read notes' },
    { value: 'Needs Perm placement', label: 'Needs Perm placement' },
    { value: 'no', label: 'No' },
    { value: 'Wants full time', label: 'Wants full time' },
  ];

   useEffect(() => {
     dispatch(fetchCandidateRoles());
     dispatch(fetchCandidateAreas());
     dispatch(fetchCandidateClasses());
     dispatch(fetchCandidateIndustries());
   }, [dispatch]);
 

  const rosterOptions = [
    { value: 'Contacted no response', label: 'Contacted no response' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'no', label: 'No' },
    { value: 'Worked for us before', label: 'Worked for us before' },
    { value: 'yes', label: 'Yes' },
  ];

  const handleResetFilters = () => {
  setSearchTerm('');
  setRoleFilter('');
  setClassFilter('');
  setAreaFilter('');
  setIndustryFilter('');
  setRosterFilter('');
  setAvailabilityFilter('');

  }

  return (
     <>
      <PageMeta
        title="All Candidate | Driver Recruitment NZ"
        description="Driver Recruitment NZ"
      />
      <PageBreadcrumb pageTitle="All Candidate" />
         <div className="flex flex-col  gap-4">
             
                <div className="w-full md:w-1/3">
                    <Input
                        type="text"
                        placeholder="Search candidate..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-64"
                    />
                </div>
                
                <div className="flex flex-col md:flex-row gap-4">
                         <Select
                      options={rosterOptions}
                      defaultValue={rosterFilter}
                      onChange={(value: string) => setRosterFilter(value)}
                      placeholder="Candidate Status"
                      className="w-full md:w-48"
                    />
                   <Select
                    options={roleOptions}
                    defaultValue={roleFilter}
                    onChange={(value: string) => setRoleFilter(value)}
                    placeholder={
                      postRoleStatus === 'loading'
                        ? 'Loading roles...'
                        : postRoleStatus === 'failed'
                        ? 'Failed to load roles'
                        : 'Select Role'
                    }
                    className="w-full md:w-48"
                  />

                  <Select
                    options={classOptions}
                    defaultValue={classFilter}
                    onChange={(value: string) => setClassFilter(value)}
                    placeholder={
                      postClassStatus === 'loading'
                        ? 'Loading classes...'
                        : postClassStatus === 'failed'
                        ? 'Failed to load classes'
                        : 'Select Class'
                    }
                    className="w-full md:w-48"
                  />

                  <Select
                    options={areaOptions}
                    defaultValue={areaFilter}
                    onChange={(value: string) => setAreaFilter(value)}
                    placeholder={
                      postAreaStatus === 'loading'
                        ? 'Loading areas...'
                        : postAreaStatus === 'failed'
                        ? 'Failed to load areas'
                        : 'Select Areas'
                    }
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
                <Select
                  options={availabilityOptions}
                  defaultValue={availabilityFilter}
                  onChange={(value: string) => setAvailabilityFilter(value)}
                  placeholder={
                    postIndustryStatus === 'loading'
                      ? 'Loading Availability...'
                      : postIndustryStatus === 'failed'
                      ? 'Failed to load Availability'
                      : 'Select Availability'
                  }
                  className="w-full md:w-48"
                />
               {(searchTerm || industryFilter || roleFilter || classFilter || rosterFilter || availabilityFilter || areaFilter) && (
              <button
                onClick={handleResetFilters}
                className="text-sm text-blue-600 hover:underline ml-2"
              >
                Reset Filter
              </button>
            )}
                </div>
            </div>
     
      <div className="mt-8">
      
          <CandidateListTable searchTerm={searchTerm} roleFilter={roleFilter} classFilter={classFilter}
          industryFilter={industryFilter}  rosterFilter={rosterFilter} availabilityFilter={availabilityFilter} areaFilter={areaFilter}/>
  
      </div>
    </>
  )
}

export default AllCandidate