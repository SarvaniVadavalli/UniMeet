import React from "react";

const ErrorState = ({
  message = "Couldn't load this. Check your connection and try again.",
  onRetry,
}) => (
  <div
    role="alert"
    className="bg-surface-container-low border border-outline-variant rounded-lg p-8 text-center space-y-4"
  >
    <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-error-container text-on-error-container">
      <span className="material-symbols-outlined" aria-hidden="true">
        error
      </span>
    </div>
    <p className="text-sm text-on-surface-variant max-w-md mx-auto">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="bg-primary text-on-primary rounded-md px-5 h-11 text-sm font-medium hover:opacity-90 active:opacity-80 transition-opacity"
      >
        Try again
      </button>
    )}
  </div>
);

export default ErrorState;
