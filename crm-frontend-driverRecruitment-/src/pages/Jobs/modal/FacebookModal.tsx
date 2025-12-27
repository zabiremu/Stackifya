import { ChangeEvent } from "react";
import { JobPost } from "../../../types/JobInterface";



interface FacebookModalProps {
  jobData: JobPost;
  onClose: () => void;
  handleImageChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleDrop: (e: React.DragEvent<Element>) => void
  handleSavePreviewFacebook: () => void
  handleRemoveToPost: () => void
}

const FacebookModal: React.FC<FacebookModalProps> = ({ jobData, onClose ,handleImageChange ,handleDrop, handleSavePreviewFacebook, handleRemoveToPost}) => {
 

  return (
   <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-6 w-full max-w-md mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Facebook Post Preview</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        className="mt-10 mb-4 p-4 border-2 border-dashed border-gray-300 rounded cursor-pointer text-center"
        onClick={() => document.getElementById('fb-img-input')?.click()}
      >
        {jobData.facebook_image
          ? <p className="text-gray-700">{jobData.facebook_image.name}</p>
          : <p className="text-gray-400">Drag & drop image here, or click to select</p>
        }
        <input
          id="fb-img-input"
          type="file"
          accept="image/jpg,image/jpeg,image/png,image/webp" 
          onChange={handleImageChange}
          className="hidden"
        />
      </div>

      {/* Preview card */}
      <div className="border rounded-lg overflow-hidden mb-6">
        {jobData.facebook_image ? (
          <img
            src={URL.createObjectURL(jobData.facebook_image)}
            alt="Post preview"
            className="w-full h-48 object-cover"
          />
        ) : (
          <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">
            Image Preview
          </div>
        )}
        <div className="p-4">
          <h3 className="font-bold text-lg mb-2">{jobData.title || 'Job Title'}</h3>
          <p className="text-sm text-gray-700 mb-2">
            {jobData.description || 'Job description will appear here.'}
          </p>
          {jobData.location && (
            <p className="text-xs text-gray-500">📍 {jobData.location}</p>
          )}
          {jobData.application_deadline && (
            <p className="text-xs text-gray-500">⏰ Deadline: {jobData.application_deadline}</p>
          )}
        </div>
      </div>

      {/* Footer buttons */}
      <div className="flex justify-end space-x-3">
       {jobData.facebook_image && jobData.posted_to_facebook ? (
    <button
      onClick={() => handleRemoveToPost()}
      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
    >
      Remove This Post
    </button>
  ) : (
    <button
      onClick={() => {
        if (jobData.facebook_image) {
          handleSavePreviewFacebook();
        }
      }}
      disabled={!jobData.facebook_image}
      className={`px-4 py-2 rounded ${
        jobData.facebook_image
          ? 'bg-green-600 hover:bg-green-700 text-white'
          : 'bg-gray-300 text-gray-600 cursor-not-allowed'
      }`}
    >
      Save Preview
    </button>
  )}
  <button
    onClick={onClose}
    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
  >
    Close
  </button>
      </div>
    </div>
  );
};

export default FacebookModal