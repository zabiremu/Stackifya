import { AlertCircle } from "react-feather";
import { ReactNode } from "react";

interface ErrorContainerProps {
  error?: ReactNode; // Accepts both strings and JSX elements
}

const ErrorContainer = ({ error }: ErrorContainerProps) => {
  if (!error) return null;

  return (
    <div className="flex items-start space-x-3 p-4 mb-6 bg-red-50 border-l-4 border-red-500 rounded-r-lg dark:bg-red-900/20 dark:border-red-400">
      <AlertCircle className="flex-shrink-0 w-6 h-6 text-red-500 dark:text-red-400" />
      <div className="text-sm font-medium text-red-700 dark:text-red-300">
        {error}
      </div>
    </div>
  );
};

export default ErrorContainer;