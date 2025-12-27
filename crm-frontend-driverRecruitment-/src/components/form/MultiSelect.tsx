import { isRejectedWithValue } from "@reduxjs/toolkit";
import type React from "react";
import { useEffect, useState } from "react";
import api from "../../api/apiService";
import { fetchCandidateAreas } from "../../redux/features/candidate/area/slice";
import { useAppDispatch } from "../../redux/hooks";
import { fetchCandidateClasses } from "../../redux/features/candidate/class/slice";
import { fetchCandidateRoles } from "../../redux/features/candidate/role/slice";
import { fetchCandidateIndustries } from "../../redux/features/candidate/industry/slice";

interface Option {
  value: string;
  text: string;
}

interface MultiSelectProps {
  label: string;
  options: Option[];
  defaultSelected?: string[];
  onChange?: (selected: string[]) => void;
  disabled?: boolean;
  showdelete?: boolean;
  // Add a prop for entity type to know which API to call
  entityType?: 'area' | 'class' | 'role' | 'industry';
}

const MultiSelectInputs: React.FC<MultiSelectProps> = ({
  options,
  defaultSelected = [],
  onChange,
  disabled = false,
  showdelete = false,
  entityType = 'area' // default value
}) => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>(defaultSelected);
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useAppDispatch();
  
  useEffect(()=>{
    console.log("Selected Options:", selectedOptions);
  }, [selectedOptions]);

  useEffect(() => {
    // Sync with parent when defaultSelected changes
    setSelectedOptions(defaultSelected);
  }, [defaultSelected]);

  const toggleDropdown = () => {
    if (!disabled) setIsOpen((prev) => !prev);
  };

  const handleSelect = (optionValue: string) => {
    const newSelectedOptions = selectedOptions.includes(optionValue)
      ? selectedOptions.filter((value) => value !== optionValue)
      : [...selectedOptions, optionValue];

    setSelectedOptions(newSelectedOptions);
    onChange?.(newSelectedOptions);
  };

  // Function 1: Remove from selection only (local)
  const removeFromSelection = (value: string) => {
    const newSelectedOptions = selectedOptions.filter(opt => opt !== value);
    setSelectedOptions(newSelectedOptions);
    onChange?.(newSelectedOptions);
  };

  // Function 2: Delete entity entirely (API call)
  const deleteEntity = async (value: string) => {
    try {
      // Map entityType to the correct API endpoint
      const endpointMap = {
        'area': '/delete-area',
        'class': '/delete-class',
        'role': '/delete-role',
        'industry': '/delete-industry'
      };
      
      const endpoint = endpointMap[entityType];
      if (!endpoint) {
        console.error(`No endpoint configured for entity type: ${entityType}`);
        return;
      }

      //@ts-ignore
      const response = await api.get(endpoint + '?id=' + value);
      
      // Refresh the list after deletion
      switch (entityType) {
        case 'area':
          dispatch(fetchCandidateAreas());
          break;
        case 'class':
        
          dispatch(fetchCandidateClasses());
          break;
        case 'role':
       
          dispatch(fetchCandidateRoles());
          break;
        case 'industry':
        
          dispatch(fetchCandidateIndustries());
          break;
      }
      
      // Also remove from selection if it was selected
      if (selectedOptions.includes(value)) {
        removeFromSelection(value);
      }
    } catch (err: any) {
      return isRejectedWithValue(err || 'Something went wrong');
    }
  };

  const selectedValuesText = selectedOptions.map(
    (value) => options.find((option) => option.value === value)?.text || ""
  );

  return (
    <div className="w-full">
      <div className="relative">
        <div
          onClick={toggleDropdown}
          className={`flex min-h-[44px] w-full cursor-pointer flex-wrap items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm transition focus-within:ring-2 focus-within:ring-brand-500 dark:border-gray-600 dark:bg-gray-900 ${
            disabled ? "cursor-not-allowed opacity-50" : ""
          }`}
        >
          {selectedValuesText.length > 0 ? (
            selectedValuesText.map((text, index) => (
              <div
                key={selectedOptions[index]}
                className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-800 dark:bg-gray-800 dark:text-white"
              >
                <span>{text}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromSelection(selectedOptions[index]);
                  }}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  aria-label={`Remove ${text}`}
                >
                  &times;
                </button>
              </div>
            ))
          ) : (
            <span className="text-sm text-gray-400 dark:text-white/60">
              Select option
            </span>
          )}

          <div className="ml-auto flex items-center pl-2">
            <svg
              className={`w-5 h-5 text-gray-600 transition-transform dark:text-white ${
                isOpen ? "rotate-180" : ""
              }`}
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M4.79175 7.39551L10.0001 12.6038L15.2084 7.39551" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {isOpen && (
          <div
            className="absolute z-40 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            {options.map((option) => (
              <div
                key={option.value}
                onClick={() => handleSelect(option.value)}
                className={`cursor-pointer px-4 py-2 text-sm text-gray-800 hover:bg-gray-100 dark:text-white dark:hover:bg-gray-700 ${
                  selectedOptions.includes(option.value) ? "bg-gray-100 dark:bg-gray-700" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{option.text}</span>
                  {showdelete && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteEntity(option.value);
                      }}
                      className="px-2 py-1 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                      aria-label={`Delete ${option.text}`}
                    >
                      X
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MultiSelectInputs;