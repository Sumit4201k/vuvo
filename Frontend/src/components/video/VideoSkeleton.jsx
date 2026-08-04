import React from 'react';

const VideoSkeleton = ({ count = 8 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex flex-col gap-2 animate-pulse">
          <div className="w-full aspect-video bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-800" />
          <div className="flex gap-2.5 items-start mt-1">
            <div className="w-8 h-8 rounded-full bg-neutral-200 dark:bg-neutral-800 flex-shrink-0" />
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="h-4 bg-neutral-200 dark:bg-neutral-800 w-full" />
              <div className="h-3 bg-neutral-200 dark:bg-neutral-800 w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default VideoSkeleton;
