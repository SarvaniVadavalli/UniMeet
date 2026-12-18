import React, { useEffect, useRef } from "react";

const Modal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger",
}) => {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement;

    const focusableSelector =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusFirst = () => {
      const el = dialogRef.current;
      if (!el) return;
      const focusables = el.querySelectorAll(focusableSelector);
      if (focusables.length > 0) {
        focusables[0].focus();
      }
    };
    const timer = setTimeout(focusFirst, 0);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(focusableSelector),
        ).filter((node) => !node.disabled);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocusRef.current && previousFocusRef.current.focus) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="absolute inset-0 bg-black/50 transition-opacity duration-150"
        onClick={onClose}
      />

      <div
        ref={dialogRef}
        className="relative w-full max-w-md bg-surface-container-low border border-outline-variant rounded-xl shadow-pop p-6 z-10"
      >
        <div className="flex items-start gap-4 mb-4">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              type === "danger"
                ? "bg-error-container text-on-error-container"
                : "bg-primary-container text-on-primary-container"
            }`}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {type === "danger" ? "warning" : "info"}
            </span>
          </div>
          <div>
            <h3
              id="modal-title"
              className="text-xl font-semibold text-on-surface"
            >
              {title}
            </h3>
            <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-5 h-11 font-medium transition-colors duration-150"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-md px-5 h-11 font-medium transition-opacity duration-150 hover:opacity-90 active:opacity-80 ${
              type === "danger"
                ? "bg-error text-on-error"
                : "bg-primary text-on-primary"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
