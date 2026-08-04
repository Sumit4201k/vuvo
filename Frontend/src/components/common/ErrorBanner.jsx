import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';

const ErrorBanner = ({ message = 'Something went wrong', onRetry }) => {
  return (
    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-[2px] text-red-600 dark:text-red-400 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm my-4">
      <div className="flex items-center gap-2">
        <AlertCircle size={18} className="flex-shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="flex items-center gap-1.5 border-red-500/30 text-red-500">
          <RefreshCw size={14} />
          <span>Retry</span>
        </Button>
      )}
    </div>
  );
};

export default ErrorBanner;
