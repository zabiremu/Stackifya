// components/ui/loader/spinner.tsx
import React from "react";

interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg";
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = "md", 
  className = "",
  ...props
}) => {
  const sizeClasses = {
    sm: "h-4 w-4 border-2",
    md: "h-8 w-8 border-3",
    lg: "h-12 w-12 border-4"
  };

  return (
    <div 
      className={`flex justify-center items-center ${className}`}
      {...props}
    >
      <div
        className={`animate-spin rounded-full border-solid border-gray-300 border-t-current ${sizeClasses[size]}`}
      />
    </div>
  );
};

export default LoadingSpinner;