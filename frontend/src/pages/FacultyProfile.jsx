import React, { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { toast } from "react-hot-toast";
import { roleLabel } from "../utils/labels";
import Avatar from "../components/Avatar";
import Modal from "../components/Modal";

const Settings = () => {
  const { user, updateProfile, deleteAccount } = useContext(AuthContext);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    currentPassword: "",
    newPassword: "",
  });

  React.useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || "",
        email: user.email || "",
      }));
    }
  }, [user]);

  const handleAccountDelete = async () => {
    setIsModalOpen(false);
    setIsDeleting(true);
    try {
      await deleteAccount();
      toast.success("Account deleted");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Couldn't delete account. Please try again.",
      );
      setIsDeleting(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const updateData = {
        name: formData.name,
        email: formData.email,
      };

      if (formData.newPassword) {
        updateData.password = formData.newPassword;
      }

      await updateProfile(updateData);
      toast.success("Changes saved");
      setIsEditMode(false);
      setFormData({
        ...formData,
        currentPassword: "",
        newPassword: "",
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Couldn't save changes. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <header>
        <h1 className="text-3xl md:text-4xl font-semibold text-on-surface">
          Settings
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Manage your profile, password, and account preferences.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-4 space-y-6">
          <div className="bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-6 flex flex-col items-center text-center space-y-3">
            <Avatar
              name={user?.name}
              seed={user?._id}
              src={user?.avatarUrl}
              role={user?.role}
              size="xl"
            />
            <div>
              <h2 className="text-xl font-semibold text-on-surface">
                {user?.name}
              </h2>
              <span className="inline-block mt-1 text-xs font-medium rounded-full px-2.5 py-1 bg-secondary-container text-on-secondary-container">
                {roleLabel(user?.role || "")}
              </span>
            </div>
          </div>

          <div className="bg-surface-container-low border border-error/40 rounded-lg shadow-card p-6 space-y-4">
            <h3 className="text-base font-semibold text-error">Danger zone</h3>
            <p className="text-sm text-on-surface-variant">
              Permanently remove your account and all associated appointments
              and slots. This cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              disabled={isDeleting}
              className="w-full border border-error text-error hover:bg-error-container/50 rounded-md px-4 h-11 text-sm font-medium transition-colors disabled:opacity-50"
            >
              {isDeleting ? "Deleting…" : "Delete account"}
            </button>
          </div>
        </div>

        <div className="md:col-span-8 bg-surface-container-low border border-outline-variant rounded-lg shadow-card p-6">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-outline-variant">
            <h2 className="text-xl font-semibold text-on-surface">
              Account details
            </h2>
            <button
              type="button"
              onClick={() => setIsEditMode(!isEditMode)}
              className="border border-outline-variant text-on-surface hover:bg-surface-container-high rounded-md px-4 h-10 text-sm font-medium transition-colors"
            >
              {isEditMode ? "Cancel" : "Edit profile"}
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="settings-name"
                  className="block text-sm font-medium text-on-surface mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  disabled={!isEditMode}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface disabled:opacity-60 disabled:cursor-not-allowed focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="settings-email"
                  className="block text-sm font-medium text-on-surface mb-1.5"
                >
                  Email
                </label>
                <input
                  id="settings-email"
                  type="email"
                  disabled={!isEditMode}
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface disabled:opacity-60 disabled:cursor-not-allowed focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                />
              </div>

              {isEditMode && (
                <>
                  <div>
                    <label
                      htmlFor="settings-current-password"
                      className="block text-sm font-medium text-on-surface mb-1.5"
                    >
                      Current password
                    </label>
                    <input
                      id="settings-current-password"
                      type="password"
                      placeholder="Leave blank to keep current"
                      value={formData.currentPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          currentPassword: e.target.value,
                        })
                      }
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="settings-new-password"
                      className="block text-sm font-medium text-on-surface mb-1.5"
                    >
                      New password
                    </label>
                    <input
                      id="settings-new-password"
                      type="password"
                      placeholder="Enter new password"
                      value={formData.newPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newPassword: e.target.value,
                        })
                      }
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-md h-11 px-3 text-base text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none"
                    />
                  </div>
                </>
              )}
            </div>

            {isEditMode && (
              <div className="pt-4 border-t border-outline-variant flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary text-on-primary rounded-md px-5 h-11 font-medium hover:opacity-90 active:opacity-80 disabled:opacity-50 transition-opacity"
                >
                  {isSubmitting ? "Saving…" : "Save changes"}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleAccountDelete}
        title="Delete account"
        message="Are you sure you want to permanently delete your account? All your appointments, slots, and profile data will be removed."
        confirmText="Delete account"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default Settings;
