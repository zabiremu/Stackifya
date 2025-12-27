import React from 'react'
import MultiSelect from '../MultiSelect'

interface Option {
  value: string
  label: string
}

interface MultiSelectInputsProps {
  label: string
  name: string
  options: Option[]
  selectedValues: string[]
  onChange: (name: string, values: string[]) => void
  showdelete?: boolean
  entityType: 'area' | 'class' | 'role' | 'industry'
}

const MultiSelectInputs: React.FC<MultiSelectInputsProps> = ({
  label = '',
  name,
  options,
  selectedValues,
  onChange,
  showdelete = false,
  entityType = 'area',
}) => {
  const transformedOptions = options.map(opt => ({
    value: opt.value,
    text: opt.label,
    selected: selectedValues.includes(opt.value),
  }))

  return (
    <div>
      <MultiSelect
        label={label}
        options={transformedOptions}
        defaultSelected={selectedValues}
        onChange={(values) => onChange(name, values)}
        showdelete={showdelete}
        entityType={entityType}
      />
    </div>
  )
}

export default MultiSelectInputs
