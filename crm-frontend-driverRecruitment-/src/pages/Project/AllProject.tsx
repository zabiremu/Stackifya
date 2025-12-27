
import PageMeta from '../../components/common/PageMeta'
import PageBreadcrumb from '../../components/common/PageBreadCrumb'

import BasicTableOne from '../../components/tables/BasicTables/BasicTableOne'

const AllProject = () => {
  return (
 <>
      <PageMeta
        title="Project | Driver Recruitment NZ"
        description="Driver Recruitment NZ"
      />
      <PageBreadcrumb pageTitle="All Projects" />
      <div className="space-y-6">
      
          <BasicTableOne />
  
      </div>
    </>
  )
}

export default AllProject