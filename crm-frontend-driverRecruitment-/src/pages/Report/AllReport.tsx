
import PageMeta from '../../components/common/PageMeta'
import PageBreadcrumb from '../../components/common/PageBreadCrumb'
import BasicTableOne from '../../components/tables/BasicTables/BasicTableOne'

const AllReport = () => {
  return (
   <>
      <PageMeta
        title="All Report | Driver Recruitment NZ"
        description="Driver Recruitment NZ"
      />
      <PageBreadcrumb pageTitle="All Report" />
      <div className="space-y-6">
      
          <BasicTableOne />
  
      </div>
    </>
  )
}

export default AllReport