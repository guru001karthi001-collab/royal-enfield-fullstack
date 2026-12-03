import { useState, useEffect, useRef } from "react";

import {
  User,
  Mail,
  ShieldCheck,
  Pencil,
  Save,
  X,
  Camera,
  LockKeyhole,
  Trash2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const {
    user,
    updateProfile,
    updateProfileImage,
    removeProfileImage,
    changePassword,
  } = useAuth();

  const fileInputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [showFullImage, setShowFullImage] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // TOAST STATE
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  // SYNC USER DATA
  useEffect(() => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });
  }, [user?.name, user?.email]);

  // HANDLE PROFILE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // HANDLE PASSWORD INPUT
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // TOAST NOTIFICATION
  const showToast = (message, type = "success") => {
    setToast({
      show: true,
      message,
      type,
    });
  };

  useEffect(() => {
    if (!toast.show) return;

    const timer = setTimeout(() => {
      setToast({
        show: false,
        message: "",
        type: "success",
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  // EDIT PROFILE
  const handleEdit = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });

    setMessage("");
    setError("");

    setIsEditing(true);
  };

  // CANCEL EDIT
  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });

    setIsEditing(false);
    setError("");
  };

  // SAVE PROFILE
  const handleSave = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.name.trim() || !formData.email.trim()) {
      showToast("Please fill all fields", "error");
      return;
    }

    const nameChanged = formData.name.trim() !== user?.name;

    const emailChanged =
      formData.email.trim().toLowerCase() !== user?.email?.toLowerCase();

    if (!nameChanged && !emailChanged) {
      showToast("No changes detected!", "error");
      return;
    }

    setLoading(true);

    try {
      const response = await updateProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
      });

      setIsEditing(false);

      showToast(response.message || "Profile updated successfully!", "success");
    } catch (err) {
      showToast(
        err.response?.data?.message || err.message || "Profile update failed",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  // UPLOAD / CHANGE PROFILE IMAGE
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image", "error");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Image size must be less than 5 MB", "error");
      e.target.value = "";
      return;
    }

    setImageLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await updateProfileImage(file);

      showToast(
        response.message || "Profile image updated successfully!",
        "success",
      );
    } catch (err) {
      showToast(
        err.response?.data?.message || err.message || "Image upload failed",
        "error",
      );
    } finally {
      setImageLoading(false);
      e.target.value = "";
    }
  };

  // REMOVE PROFILE IMAGE
  const handleRemoveImage = async () => {
    try {
      setImageLoading(true);

      await removeProfileImage();

      setShowDeleteConfirm(false);
      setShowFullImage(false);

      showToast("Profile photo removed successfully!", "success");

      return true;
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to remove profile photo",
        "error",
      );

      return false;
    } finally {
      setImageLoading(false);
    }
  };

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setShowFullImage(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // CHANGE PASSWORD
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (passwordData.newPassword.length < 6) {
      showToast("New password must contain at least 6 characters", "error");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }

    setLoading(true);

    try {
      const response = await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      showToast(
        response.message || "Password changed successfully!",
        "success",
      );

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setIsChangingPassword(false);
    } catch (err) {
      showToast(
        err.response?.data?.message || err.message || "Password change failed",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-20 py-10">
      <div className="mx-auto">
        {/* PAGE HEADING */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900">My Profile</h1>

          <p className="mt-2 text-gray-500">
            Manage your personal account information.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-md">
          {/* PROFILE HEADER */}
          <div className="mb-8 flex flex-wrap items-center gap-5 border-b pb-6">
            <div className="relative">
              {/* PROFILE IMAGE */}
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                  onClick={() => setShowFullImage(true)}
                  className="h-24 w-24 cursor-pointer rounded-full border-4 border-red-100 object-cover transition duration-300 hover:scale-105 hover:shadow-lg"
                  title="Click to view full image"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-red-100 text-red-700">
                  <User size={42} />
                </div>
              )}

              {/* CHANGE PHOTO BUTTON */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={imageLoading}
                className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-red-700 text-white shadow-md transition hover:bg-red-800 disabled:opacity-50"
                title="Change profile picture"
              >
                <Camera size={18} />
              </button>

              {/* FILE INPUT */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            {/* FULL SIZE PROFILE IMAGE MODAL */}

            {/* FULL SIZE PROFILE IMAGE MODAL */}
            {showFullImage && user?.profileImage && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                onClick={() => {
                  setShowFullImage(false);
                  setShowDeleteConfirm(false);
                }}
              >
                <div
                  className="relative flex w-full max-w-2xl flex-col items-center rounded-2xl bg-white p-5 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* CLOSE BUTTON */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowFullImage(false);
                      setShowDeleteConfirm(false);
                    }}
                    className="absolute right-4 top-4 z-10 rounded-full bg-gray-900 p-2 text-white hover:bg-red-600"
                  >
                    <X size={24} />
                  </button>

                  {/* LARGE PROFILE IMAGE */}
                  <img
                    src={user.profileImage}
                    alt="Profile"
                    className="h-[65vh] w-full rounded-xl object-contain"
                  />

                  {/* REMOVE PHOTO BUTTON */}
                  {!showDeleteConfirm && (
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className="mt-5 flex items-center gap-2 rounded-lg bg-red-600 px-7 py-3 font-semibold text-white transition hover:bg-red-700"
                    >
                      <Trash2 size={19} />
                      Remove Photo
                    </button>
                  )}

                  {/* CUSTOM DELETE CONFIRMATION CARD */}
                  {showDeleteConfirm && (
                    <div className="mt-5 w-full max-w-md rounded-xl border border-gray-200 bg-gray-50 p-5 text-center shadow-sm">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                        <Trash2 size={24} />
                      </div>

                      <h3 className="text-lg font-bold text-gray-900">
                        Delete Profile Photo?
                      </h3>

                      <p className="mt-2 text-sm text-gray-600">
                        Are you sure you want to delete your profile photo? You
                        cannot undo this action.
                      </p>

                      <div className="mt-5 flex justify-center gap-3">
                        {/* YES DELETE */}
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          disabled={imageLoading}
                          className="rounded-lg bg-red-600 px-6 py-2.5 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                        >
                          {imageLoading ? "Deleting..." : "Yes, Delete"}
                        </button>

                        {/* NO CANCEL */}
                        <button
                          type="button"
                          onClick={() => setShowDeleteConfirm(false)}
                          disabled={imageLoading}
                          className="rounded-lg border border-gray-300 bg-white px-6 py-2.5 font-semibold text-gray-700 transition hover:bg-gray-100"
                        >
                          No, Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {user?.name || "User"}
              </h2>

              <p className="text-gray-500">{user?.email}</p>

              <p className="mt-1 text-sm font-medium capitalize text-red-700">
                {user?.role || "User"} Account
              </p>

              {imageLoading && (
                <p className="mt-2 text-sm text-red-700">Processing image...</p>
              )}
            </div>
          </div>

          {/* SUCCESS MESSAGE */}
          {message && (
            <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
              {message}
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
              {error}
            </div>
          )}

          {/* PERSONAL INFORMATION */}
          <h3 className="mb-5 text-lg font-bold text-gray-900">
            Personal Information
          </h3>

          <form onSubmit={handleSave}>
            <div className="space-y-5">
              {/* NAME */}
              <div className="flex items-center gap-4 rounded-xl p-5">
                <User className="text-red-700" size={22} />

                <div className="flex-1">
                  <p className="mb-2 text-gray-500">Full Name</p>

                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      minLength={2}
                      placeholder="Enter your full name"
                      className="w-[500px] rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                    />
                  ) : (
                    <p className="font-semibold text-gray-900">
                      {user?.name || "Not available"}
                    </p>
                  )}
                </div>
              </div>

              {/* EMAIL */}
              <div className="flex items-center gap-4 rounded-xl p-5">
                <Mail className="text-red-700" size={22} />

                <div className="flex-1">
                  <p className="mb-2 text-sm text-gray-500">Email Address</p>

                  {isEditing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="Enter your email"
                      className="w-[500px] rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                    />
                  ) : (
                    <p className="font-semibold text-gray-900">
                      {user?.email || "Not available"}
                    </p>
                  )}
                </div>
              </div>

              {/* ROLE */}
              <div className="flex items-center gap-4 rounded-xl p-5">
                <ShieldCheck className="text-red-700" size={22} />

                <div>
                  <p className="text-sm text-gray-500">Account Type</p>

                  <p className="font-semibold capitalize text-gray-900">
                    {user?.role || "User"}
                  </p>
                </div>
              </div>
            </div>

            {/* TOAST NOTIFICATION */}
            {toast.show && (
              <div
                className={`fixed right-6 top-24 z-[9999] flex items-center gap-3 rounded-xl px-6 py-4 shadow-xl transition-all duration-300 ${
                  toast.type === "success"
                    ? "border-l-4 border-green-600 bg-white text-green-700"
                    : "border-l-4 border-red-600 bg-white text-red-700"
                }`}
              >
                <div className="text-sm font-semibold">{toast.message}</div>

                <button
                  type="button"
                  onClick={() =>
                    setToast({
                      show: false,
                      message: "",
                      type: "success",
                    })
                  }
                  className="ml-3"
                >
                  <X size={18} />
                </button>
              </div>
            )}

            {/* PROFILE ACTION BUTTONS */}
            <div className="mt-8 flex flex-wrap gap-3">
              {isEditing ? (
                <>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg bg-red-700 px-6 py-3 font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
                  >
                    <Save size={18} />
                    {loading ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleEdit}
                  className="flex items-center gap-2 rounded-lg bg-red-700 px-6 py-3 font-semibold text-white transition hover:bg-red-800"
                >
                  <Pencil size={18} />
                  Edit Profile
                </button>
              )}
            </div>
          </form>

          {/* CHANGE PASSWORD SECTION */}
          <div className="mt-10 border-t pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Security</h3>

                <p className="mt-1 text-sm text-gray-500">
                  Manage your account password.
                </p>
              </div>

              {!isChangingPassword && (
                <button
                  type="button"
                  onClick={() => {
                    setMessage("");
                    setError("");
                    setIsChangingPassword(true);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-red-700 px-5 py-3 font-semibold text-red-700 transition hover:bg-red-50"
                >
                  <LockKeyhole size={18} />
                  Change Password
                </button>
              )}
            </div>

            {/* PASSWORD FORM */}
            {isChangingPassword && (
              <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Current Password
                  </label>

                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                    autoComplete="current-password"
                    placeholder="Enter current password"
                    className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    New Password
                  </label>

                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Enter new password"
                    className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Confirm New Password
                  </label>

                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg bg-red-700 px-6 py-3 font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                  >
                    <Save size={18} />
                    {loading ? "Updating..." : "Update Password"}
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setIsChangingPassword(false);

                      setPasswordData({
                        currentPassword: "",
                        newPassword: "",
                        confirmPassword: "",
                      });

                      setError("");
                    }}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
