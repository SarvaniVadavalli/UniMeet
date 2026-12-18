import React from "react";

export const CardSkeleton = ({ count = 3 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-surface-container-low border border-outline-variant rounded-lg p-5 animate-pulse space-y-3"
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-surface-container-high" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-surface-container-high" />
            <div className="h-3 w-1/2 rounded bg-surface-container-high" />
          </div>
          <div className="h-6 w-20 rounded-full bg-surface-container-high" />
        </div>
      </div>
    ))}
  </div>
);

export const GridCardSkeleton = ({ count = 6 }) => (
  <div
    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    aria-busy="true"
    aria-label="Loading"
  >
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-surface-container-low border border-outline-variant rounded-lg p-5 animate-pulse space-y-3"
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-surface-container-high" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 rounded bg-surface-container-high" />
            <div className="h-3 w-1/2 rounded bg-surface-container-high" />
          </div>
        </div>
        <div className="h-3 w-full rounded bg-surface-container-high" />
        <div className="h-3 w-4/5 rounded bg-surface-container-high" />
      </div>
    ))}
  </div>
);
