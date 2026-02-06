import React, { forwardRef } from 'react';
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label &&
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            {label}
          </label>
        }
        <div className="relative">
          {icon &&
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              {icon}
            </div>
          }
          <input
            ref={ref}
            className={`
              block w-full rounded-xl border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 
              text-gray-900 dark:text-white placeholder-gray-400
              focus:border-blue-500 focus:ring-blue-500 focus:ring-2 focus:ring-opacity-20
              disabled:bg-gray-50 disabled:text-gray-500
              transition-colors duration-200
              ${icon ? 'pl-10' : 'pl-4'}
              py-2.5
              ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : ''}
              ${className}
            `}
            {...props} />

        </div>
        {error &&
        <p className="mt-1.5 text-sm text-red-500 animate-in slide-in-from-top-1">
            {error}
          </p>
        }
      </div>);

  }
);
Input.displayName = 'Input';