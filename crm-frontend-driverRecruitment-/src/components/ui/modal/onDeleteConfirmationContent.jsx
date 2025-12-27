interface DeleteConfirmationContentProps {
  clientName: string;
  onCancel: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export default const DeleteConfirmationContent = ({
  clientName,
  onCancel,
  onConfirm,
  isDeleting = false,
}: DeleteConfirmationContentProps) => {
  return (
    <div className="p-6 max-w-md w-full">
      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
        Confirm Deletion
      </h3>
      <p className="text-gray-600 dark:text-gray-300 mb-6">
        Are you sure you want to delete <span className="font-semibold">{clientName}</span>? 
        This action cannot be undone.
      </p>
      <div className="flex justify-end space-x-3">
        <button
          
          onClick={onCancel}
          className="px-4 py-2"
          disabled={isDeleting}
        >
          Cancel
        </button>
        <button
        
          onClick={onConfirm}
          className="px-4 py-2"
          loading={isDeleting}
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </div>
  );
};