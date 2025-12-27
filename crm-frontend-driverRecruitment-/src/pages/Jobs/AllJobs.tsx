import  { useState } from 'react';
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import JobListTable from '../../components/tables/BasicTables/JobListTable';
import Input from '../../components/form/input/InputField';

const AllJobs = () => {
  const [filter, setFilter] = useState('');

  return (
    <>
      <PageMeta
        title="All Jobs | Driver Recruitment NZ"
        description="Driver Recruitment NZ"
      />
      <PageBreadcrumb pageTitle="All Jobs" />

    
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div className="w-full md:w-1/3">
            <Input
              type="text"
              placeholder="Search jobs..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full md:w-64"
            />
          </div>
        </div>

        <div className="mt-6">
          <JobListTable filter={filter} statusFilter="exclude_closed" />
        </div>
    
    </>
  );
};

export default AllJobs;