import { useEffect, useState } from "react";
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

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [users, setUsers] = useState([]);
  const [roleBusy, setRoleBusy] = useState("");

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
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
  const remove = async (id) => {
    if (!window.confirm("Delete this motorcycle?")) return;
    try {
      await api.delete(`/bikes/${id}`);
      await load();
    } catch {
      setMessage("Delete failed");
    }
  };

  const status = async (id, value) => {

    try {
      setMessage("Updating booking status...");

      const response = await api.patch(`/bookings/${id}/status`, {
        status: value,
      });

      setMessage(response.data.emailMessage || response.data.message);

      await load();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not update booking status",
      );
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
      {/* Dashboard Statistics */}
      {/* <div className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
      </div> */}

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

        {/* RIGHT SIDE - Add Motorcycle Form */}
        {/* <form
          className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8"
        >
          {/* <div className="mb-6 flex items-center gap-3">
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
          </div> */}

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
              // onClick={() => {
              //   setEditing(null);
              //   setForm(empty);
              //   setImageFile(null);
              //   setImagePreview("");
              // }}
              className="rounded-full border px-6 py-3 text-sm font-bold"
            >
              Cancel edit
            </button>
          )}
          <p className="self-center text-sm text-neutral-600">{message}</p>
        </div>
      </form>
      <section className="mt-9 rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <Bike className="text-red-700" />
          <h2 className="text-xl font-black">Motorcycles ({bikes.length})</h2>
        </div>
        {bikes.length === 0 ? (
          <p className="text-sm text-neutral-500">No motorcycles available.</p>
        ) : (
          <div className="divide-y divide-neutral-100">
            {bikes.map((b) => (
              <div
                key={b._id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={b.image}
                    alt={b.name}
                    className="h-14 w-20 rounded-lg object-cover"
                  />
                  <div>
                    <p className="font-bold">{b.name}</p>
                    <p className="mt-1 text-sm text-neutral-500">
                      ₹{Number(b.price).toLocaleString("en-IN")} · {b.engine}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => edit(b)}
                    className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    onClick={() => remove(b._id)}
                    className="inline-flex items-center gap-2 rounded-full border border-red-100 px-4 py-2 text-xs font-bold text-red-700"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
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
                  onChange={(e) => status(b._id, e.target.value)}
                >
                  {["Pending", "Confirmed", "Completed", "Cancelled"].map(
                    (x) => (
                      <option key={x}>{x}</option>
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
