import { useEffect, useMemo, useState } from "react";
import { Bike, Plus, Trash2, Pencil, CalendarDays } from "lucide-react";
import api from "../api";

const empty = {
  name: "",
  category: "Roadster",
  engine: "",
  price: "",
  stock: 0,
  image: "",
  description: "",
  featured: false,
  specifications: {
    maxPower: "",
    maxTorque: "",
    transmission: "",
    fuelTank: "",
    brakes: "",
    abs: "",
    mileage: "",
    weight: "",
  },
  featuresText: "",
  colorsText: "",
  galleryText: "",
  includedItemsText: "",
};
const input =
  "w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-700";
export default function Admin() {
  const [bikes, setBikes] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [confirmStatus, setConfirmStatus] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [confirmBike, setConfirmBike] = useState(null);
  const [deletingBike, setDeletingBike] = useState("");
  // Motorcycle search, filter and pagination
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("recent");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const load = async () => {
    const [b, r] = await Promise.all([api.get("/bikes"), api.get("/bookings")]);
    setBikes(b.data);
    setBookings(r.data);
  };

  useEffect(() => {
    load().catch(() => setMessage("Could not load admin data"));
  }, []);

  // Dashboard statistics
  const totalBikes = bikes.length;

  // Get unique motorcycle categories
  const categories = [
    "All",
    ...new Set(bikes.map((bike) => bike.category).filter(Boolean)),
  ];

  // Search, filter and sort motorcycles
  const filteredBikes = useMemo(() => {
    let result = [...bikes];

    // Search by motorcycle name
    if (search.trim()) {
      result = result.filter((bike) =>
        bike.name.toLowerCase().includes(search.trim().toLowerCase()),
      );
    }

    // Filter by category
    if (categoryFilter !== "All") {
      result = result.filter((bike) => bike.category === categoryFilter);
    }

    // Sorting
    if (sortBy === "price-low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "recent") {
      result.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
    }

    return result;
  }, [bikes, search, categoryFilter, sortBy]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredBikes.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const paginatedBikes = filteredBikes.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, sortBy, itemsPerPage]);

  // Keep current page valid after deleting motorcycles
  useEffect(() => {
    setCurrentPage((previousPage) =>
      Math.max(1, Math.min(previousPage, totalPages || 1)),
    );
  }, [totalPages]);

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter((b) => b.status === "Pending").length;

  const confirmedBookings = bookings.filter(
    (b) => b.status === "Confirmed",
  ).length;

  const completedBookings = bookings.filter(
    (b) => b.status === "Completed",
  ).length;

  const customerIds = bookings
    .map((b) => b.user?._id || b.user?.email || b.phone)
    .filter(Boolean);

  const totalCustomers = new Set(customerIds).size;
  const change = (e) =>
    setForm({
      ...form,
      [e.target.name]:
        e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });
  const submit = async (e) => {
    e.preventDefault();

    setBusy(true);
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("specifications", JSON.stringify(form.specifications));

      formData.append(
        "features",
        JSON.stringify(
          form.featuresText
            .split("\n")
            .map((x) => x.trim())
            .filter(Boolean),
        ),
      );

      formData.append(
        "colors",
        JSON.stringify(
          form.colorsText
            .split("\n")
            .map((x) => x.trim())
            .filter(Boolean),
        ),
      );

      formData.append(
        "gallery",
        JSON.stringify(
          form.galleryText
            .split("\n")
            .map((x) => x.trim())
            .filter(Boolean),
        ),
      );

      formData.append(
        "includedItems",
        JSON.stringify(
          form.includedItemsText
            .split("\n")
            .map((x) => x.trim())
            .filter(Boolean),
        ),
      );

      formData.append("name", form.name);
      formData.append("category", form.category);
      formData.append("engine", form.engine);
      formData.append("price", form.price);
      formData.append("stock", form.stock);
      formData.append("description", form.description);
      formData.append("featured", String(form.featured));

      if (imageFile) {
        // Upload image from computer
        formData.append("image", imageFile);
      } else if (form.image) {
        // Use online image URL
        formData.append("image", form.image);
      }

      if (editing) {
        await api.put(`/bikes/${editing}`, formData);
      } else {
        await api.post("/bikes", formData);
      }

      setForm(empty);
      setImageFile(null);
      setImagePreview("");
      setEditing(null);

      setMessage(
        editing
          ? "Motorcycle updated successfully."
          : "Motorcycle added successfully.",
      );

      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save motorcycle");
    } finally {
      setBusy(false);
    }
  };
  const edit = (b) => {
    setEditing(b._id);

    setImageFile(null);
    setImagePreview(b.image || "");

    setForm({
      name: b.name,
      category: b.category,
      engine: b.engine,
      price: b.price,
      stock: b.stock ?? 0,
      image: b.image,
      description: b.description || "",
      featured: !!b.featured,

      specifications: {
        maxPower: b.specifications?.maxPower || "",
        maxTorque: b.specifications?.maxTorque || "",
        transmission: b.specifications?.transmission || "",
        fuelTank: b.specifications?.fuelTank || "",
        brakes: b.specifications?.brakes || "",
        abs: b.specifications?.abs || "",
        mileage: b.specifications?.mileage || "",
        weight: b.specifications?.weight || "",
      },

      featuresText: (b.features || []).join("\n"),
      colorsText: (b.colors || []).join("\n"),
      galleryText: (b.gallery || []).join("\n"),
      includedItemsText: (b.includedItems || []).join("\n"),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
  const remove = async (id) => {
    try {
      setDeletingBike(id);
      setMessage("");

      await api.delete(`/bikes/${id}`);

      setConfirmBike(null);
      setMessage("Motorcycle deleted successfully.");

      await load();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not delete motorcycle",
      );
    } finally {
      setDeletingBike("");
    }
  };

  const status = async (id, value) => {
    try {
      setUpdatingStatus(true);
      setMessage("Updating booking status...");

      const response = await api.patch(`/bookings/${id}/status`, {
        status: value,
      });

      setMessage(response.data.emailMessage || response.data.message);

      setConfirmStatus(null);

      await load();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not update booking status",
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const changeRole = async (id, newRole) => {
    const action =
      newRole === "admin"
        ? "make this user an Admin"
        : "change this user to User";

    if (!window.confirm(`Are you sure you want to ${action}?`)) {
      return;
    }

    setRoleBusy(id);
    setMessage("");

    try {
      const response = await api.patch(`/users/${id}/role`, {
        role: newRole,
      });

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user._id === id ? { ...user, role: response.data.user.role } : user,
        ),
      );

      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not update user role");
    } finally {
      setRoleBusy("");
    }
  };

  return (
    <main className="mx-auto px-5 py-12 sm:px-8">
      <div className="mb-9">
        <p className="text-xs font-extrabold uppercase tracking-[.25em] text-red-700">
          Management
        </p>
        <h1 className="mt-2 text-4xl font-black">Admin dashboard</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Manage motorcycles and customer test ride requests.
        </p>
      </div>

      {/* Dashboard Statistics + Add Motorcycle */}
      <div className="mb-9  grid-cols-2 gap-6 lg:grid-cols-2 lg:items-start">
        {/* LEFT SIDE - Dashboard Statistics */}
        <h2 className="mb-4 text-xl font-black">Dashboard Overview</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">Total Motorcycles</p>
            <h2 className="mt-2 text-3xl font-black">{totalBikes}</h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">Total Bookings</p>
            <h2 className="mt-2 text-3xl font-black">{totalBookings}</h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">Total Customers</p>
            <h2 className="mt-2 text-3xl font-black">{totalCustomers}</h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">Pending Bookings</p>
            <h2 className="mt-2 text-3xl font-black text-yellow-600">
              {pendingBookings}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">Confirmed Bookings</p>
            <h2 className="mt-2 text-3xl font-black text-blue-600">
              {confirmedBookings}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-neutral-500">Completed Bookings</p>
            <h2 className="mt-2 text-3xl font-black text-green-600">
              {completedBookings}
            </h2>
          </div>
        </div>

        {/* KEEP YOUR EXISTING FORM CONTENT HERE */}
        {/* </form> */}
      </div>
      <form
        onSubmit={submit}
        className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="mb-6 flex items-center gap-3">
          <span className="rounded-xl bg-red-50 p-3 text-red-700">
            <Plus size={20} />
          </span>
          <div>
            <h2 className="text-xl font-black">
              {editing ? "Edit motorcycle" : "Add motorcycle"}
            </h2>
            <p className="text-xs text-neutral-500">
              Enter accurate motorcycle details.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            className={input}
            name="name"
            placeholder="Motorcycle name"
            value={form.name}
            onChange={change}
            required
          />

          <input
            className={input}
            name="engine"
            placeholder="Engine (e.g. 349cc)"
            value={form.engine}
            onChange={change}
            required
          />

          <input
            className={input}
            name="price"
            type="number"
            min="0"
            placeholder="Price in INR"
            value={form.price}
            onChange={change}
            required
          />

          <input
            className={input}
            name="stock"
            type="number"
            min="0"
            placeholder="Available Stock"
            value={form.stock}
            onChange={change}
            required
          />

          <input
            className={input}
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={change}
          />

          <label className="flex items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-semibold">
            <input
              className="accent-red-700"
              name="featured"
              type="checkbox"
              checked={form.featured}
              onChange={change}
            />
            Featured motorcycle
          </label>

          <textarea
            className={`${input} min-h-28 sm:col-span-2`}
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={change}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-3 block text-sm font-bold">
            Motorcycle Image
          </label>

          {/* Online Image URL */}

          <div className="mb-4">
            <label className="mb-2 block text-sm font-semibold text-neutral-600">
              Option 1: Enter Online Image URL
            </label>

            <input
              type="url"
              name="image"
              placeholder="Paste image URL here (https://...)"
              value={form.image}
              onChange={(e) => {
                setForm({
                  ...form,
                  image: e.target.value,
                });

                setImageFile(null);
                setImagePreview(e.target.value);
              }}
              className={input}
            />

            <p className="mt-2 text-xs text-neutral-500">
              Paste an image URL from Unsplash or another image website.
            </p>
          </div>

          {/* Local Image Upload */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-neutral-600">
              Option 2: Upload Image From Computer
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;

                setImageFile(file);

                if (file) {
                  setImagePreview(URL.createObjectURL(file));

                  // Clear online URL when selecting a local file
                  setForm({
                    ...form,
                    image: "",
                  });
                }
              }}
              className={input}
            />
          </div>

          {/* Image Preview */}

          {imagePreview && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-bold">Image Preview</p>

              <img
                src={imagePreview}
                alt="Motorcycle preview"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="h-48 w-72 rounded-xl border object-cover"
              />
            </div>
          )}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            disabled={busy}
            className="rounded-full bg-red-700 px-6 py-3 text-sm font-extrabold text-white"
          >
            {busy
              ? "Saving..."
              : editing
                ? "Update motorcycle"
                : "Add motorcycle"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setForm(empty);
                setImageFile(null);
              }}
              className="rounded-full border px-6 py-3 text-sm font-bold"
            >
              Cancel edit
            </button>
          )}
          <p className="self-center text-sm text-neutral-600">{message}</p>
        </div>
      </form>
      <section className="mt-9 rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Bike className="text-red-700" />

            <h2 className="text-xl font-black">
              Manage Motorcycles ({bikes.length})
            </h2>
          </div>

          <span className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-700">
            {filteredBikes.length} Results
          </span>
        </div>

        {/* Search */}
        <div className="mb-5">
          <input
            type="text"
            placeholder="Search motorcycles by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={input}
          />
        </div>

        {/* Filters and Sorting */}
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={input}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "All" ? "All Categories" : category}
              </option>
            ))}
          </select>

          {/* Sorting */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={input}
          >
            <option value="recent">Recently Added</option>
            <option value="name">Name: A to Z</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>

          {/* Items Per Page */}
          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className={input}
          >
            <option value={10}>Show 10</option>
            <option value={20}>Show 20</option>
            <option value={50}>Show 50</option>
          </select>
        </div>

        {/* Motorcycle List */}
        {filteredBikes.length === 0 ? (
          <div className="py-12 text-center">
            <Bike className="mx-auto mb-3 text-neutral-300" size={40} />

            <p className="font-bold text-neutral-600">No motorcycles found.</p>

            <p className="mt-1 text-sm text-neutral-400">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {paginatedBikes.map((b) => (
              <div
                key={b._id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                {/* Bike Details */}
                <div className="flex items-center gap-4">
                  <img
                    src={b.image}
                    alt={b.name}
                    className="h-16 w-24 rounded-lg object-cover"
                  />

                  <div>
                    <p className="font-bold">{b.name}</p>

                    <p className="mt-1 text-sm text-neutral-500">
                      ₹{Number(b.price).toLocaleString("en-IN")} · {b.engine}
                    </p>

                    <p className="mt-1 text-xs text-neutral-400">
                      {b.category} · Stock: {b.stock}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => edit(b)}
                    className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmBike(b)}
                    className="inline-flex items-center gap-2 rounded-full border border-red-100 px-4 py-2 text-xs font-bold text-red-700 transition hover:bg-red-700 hover:text-white"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DELETE MOTORCYCLE CONFIRMATION */}
        {confirmBike && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
            onClick={() => {
              if (!deletingBike) setConfirmBike(null);
            }}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Icon */}
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
                <Trash2 size={28} />
              </div>

              {/* Message */}
              <h2 className="mt-4 text-center text-xl font-black text-neutral-900">
                Delete Motorcycle?
              </h2>

              <p className="mt-2 text-center text-sm text-neutral-500">
                Are you sure you want to delete{" "}
                <span className="font-bold text-neutral-900">
                  {confirmBike.name}
                </span>
                ? This action cannot be undone.
              </p>

              {/* Buttons */}
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => remove(confirmBike._id)}
                  disabled={!!deletingBike}
                  className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {deletingBike ? "Deleting..." : "Yes, Delete"}
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmBike(null)}
                  disabled={!!deletingBike}
                  className="rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
                >
                  No, Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BOOKING STATUS CONFIRMATION CARD */}
        {confirmStatus && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
            onClick={() => {
              if (!updatingStatus) setConfirmStatus(null);
            }}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Icon */}
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
                <CalendarDays size={28} />
              </div>

              {/* Heading */}
              <h2 className="mt-4 text-center text-xl font-black text-neutral-900">
                Confirm Booking Status?
              </h2>

              {/* Description */}
              <p className="mt-2 text-center text-sm text-neutral-500">
                Are you sure you want to change the booking status for{" "}
                <span className="font-bold text-neutral-900">
                  {confirmStatus.customerName}
                </span>
                ?
              </p>

              {/* Status Details */}
              <div className="mt-5 rounded-xl bg-neutral-50 p-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Motorcycle
                </p>

                <p className="mt-1 font-bold text-neutral-900">
                  {confirmStatus.bikeName}
                </p>

                <div className="mt-4 flex items-center justify-center gap-3">
                  <span className="rounded-full bg-yellow-100 px-3 py-2 text-xs font-bold text-yellow-800">
                    {confirmStatus.currentStatus}
                  </span>

                  <span className="text-neutral-400">→</span>

                  <span className="rounded-full bg-red-100 px-3 py-2 text-xs font-bold text-red-700">
                    {confirmStatus.newStatus}
                  </span>
                </div>
              </div>

              {/* YES / NO BUTTONS */}
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    status(confirmStatus.id, confirmStatus.newStatus)
                  }
                  disabled={updatingStatus}
                  className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {updatingStatus ? "Updating..." : "Yes, Update"}
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmStatus(null)}
                  disabled={updatingStatus}
                  className="rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
                >
                  No, Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pagination Footer */}
        {filteredBikes.length > 0 && (
          <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-neutral-100 pt-5 sm:flex-row">
            <p className="text-sm text-neutral-500">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, filteredBikes.length)} of{" "}
              {filteredBikes.length} motorcycles
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    type="button"
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-9 min-w-9 rounded-lg px-3 text-sm font-bold ${
                      currentPage === page
                        ? "bg-red-700 text-white"
                        : "border hover:bg-neutral-100"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="mt-9 rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <CalendarDays className="text-red-700" />
          <h2 className="text-xl font-black">
            Test ride requests ({bookings.length})
          </h2>
        </div>
        {bookings.length === 0 ? (
          <p className="text-sm text-neutral-500">No test ride requests yet.</p>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b._id}
                className="grid gap-3 rounded-2xl bg-stone-50 p-4 md:grid-cols-[1fr_auto] md:items-center"
              >
                <div>
                  <p className="font-bold">
                    {b.bike?.name || "Motorcycle"} — {b.fullName}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {b.user?.email} · {b.phone} · {b.city}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Preferred date:{" "}
                    {new Date(b.preferredDate).toLocaleDateString("en-IN")}
                  </p>
                  {b.message && <p className="mt-2 text-sm">{b.message}</p>}
                </div>
                <select
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm"
                  value={b.status}
                  onChange={(e) => {
                    const newStatus = e.target.value;

                    if (newStatus === b.status) return;

                    setConfirmStatus({
                      id: b._id,
                      bikeName: b.bike?.name || "Motorcycle",
                      customerName: b.fullName,
                      currentStatus: b.status,
                      newStatus,
                    });
                  }}
                >
                  {["Pending", "Confirmed", "Completed", "Cancelled"].map(
                    (x) => (
                      <option key={x} value={x}>
                        {x}
                      </option>
                    ),
                  )}
                </select>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
