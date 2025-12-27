import { ChangeEvent, useState, useImperativeHandle, forwardRef } from 'react';

interface FileUploadProps {
  id: string;
  accept?: string;
  onChange: (files: FileList | null) => void;
  disabled?: boolean;
  multiple?: boolean; // Allow multiple file uploads
  hideFileList?: boolean; // Option to hide the internal file list display
  hideFileName?: boolean; // Option to hide the file name/count in input
}

export interface FileUploadRef {
  reset: () => void;
}

const FileUpload = forwardRef<FileUploadRef, FileUploadProps>(({
  id,
  accept = '*',
  onChange,
  disabled = false,
  multiple = false, // Default to single file upload
  hideFileList = false, // Default to showing the file list
  hideFileName = false, // Default to showing the file name
}, ref) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);  // Store selected files in the state

  // Expose reset method to parent
  useImperativeHandle(ref, () => ({
    reset: () => {
      setSelectedFiles([]);
      const input = document.getElementById(id) as HTMLInputElement;
      if (input) input.value = '';
    }
  }));

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const files = e.target.files;
    if (files) {
      const newFilesArray = Array.from(files); // Convert FileList to an array
      setSelectedFiles((prevFiles) => [...prevFiles, ...newFilesArray]);  // Append new files to existing files
      onChange(files);  // Pass the FileList to the parent component
    }
  };

  return (
    <div>
      <input
        id={id}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        disabled={disabled}
        className={`block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-400 dark:border-gray-600 dark:bg-dark-700 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold ${
          disabled
            ? 'file:bg-gray-400 file:text-gray-200 cursor-not-allowed opacity-70'
            : 'file:bg-brand-500 file:text-white hover:file:bg-brand-600'
        } ${hideFileName ? '[&::file-selector-button]:after:hidden' : ''}`}
        style={hideFileName ? { color: 'transparent' } : undefined}
        multiple={multiple} // Allow multiple file selection
      />
      
      {/* Display the selected files */}
      {!hideFileList && selectedFiles.length > 0 && (
        <div className="mt-2">
          <h4 className="text-sm font-medium text-gray-700">Selected Files:</h4>
          <ul className="list-disc pl-5">
            {selectedFiles.map((file, index) => (
              <li key={index} className="text-sm text-gray-500">
                {file.name} ({file.size} bytes)
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
});

FileUpload.displayName = 'FileUpload';

export default FileUpload;
