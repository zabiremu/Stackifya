
import PageMeta from '../../components/common/PageMeta';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import DefaultInputs from '../../components/form/form-elements/DefaultInputs';
import SelectInputs from '../../components/form/form-elements/SelectInputs';
import TextAreaInput from '../../components/form/form-elements/TextAreaInput';
import InputStates from '../../components/form/form-elements/InputStates';
import InputGroup from '../../components/form/form-elements/InputGroup';
import FileInputExample from '../../components/form/form-elements/FileInputExample';
import CheckboxComponents from '../../components/form/form-elements/CheckboxComponents';
import RadioButtons from '../../components/form/form-elements/RadioButtons';
import ToggleSwitch from '../../components/form/form-elements/ToggleSwitch';
import DropzoneComponent from '../../components/form/form-elements/DropZone';

const AddProject = () => {
  return (
    <div>
      <PageMeta
        title="Add Project"
        description="Driver Recruitment NZ"
      />
      <PageBreadcrumb pageTitle="Add Project" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <DefaultInputs />
          <SelectInputs />
          <TextAreaInput />
          <InputStates />
        </div>
        <div className="space-y-6">
          <InputGroup />
          <FileInputExample />
          <CheckboxComponents />
          <RadioButtons />
          <ToggleSwitch />
          <DropzoneComponent />
        </div>
      </div>
    </div>
  )
}

export default AddProject;