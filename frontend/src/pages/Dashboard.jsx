import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { CalendarDays, Heart, UserRound, Trash2 } from "lucide-react";

import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState("");

  const [confirmBooking, setConfirmBooking] = useState(null);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  // SHOW TOAST MESSAGE
  const showToast = (message, type = "success") => {
    setToast({
      show: true,
      message,
      type,
    });
  };

  // AUTO HIDE TOAST AFTER 3 SECONDS
  useEffect(() => {
    if (!toast.show) return;

    const timer = setTimeout(() => {
      setToast({
        show: false,
        message: "",
        type: "success",
      });
    }, 5000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Load bookings and wishlist
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setError("");

        const { data } = await api.get("/bookings/mine");

        setBookings(data);

        const ids = JSON.parse(
          localStorage.getItem(`wishlist-${user.id}`) || "[]",
        );

        if (ids.length > 0) {
          const response = await api.get("/bikes");

          setWishlist(response.data.filter((bike) => ids.includes(bike._id)));
        } else {
          setWishlist([]);
        }
      } catch (e) {
        setError(e.response?.data?.message || "Could not load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [user.id]);

  // REMOVE BOOKING
  const removeBooking = async (bookingId) => {
    try {
      setRemoving(bookingId);
      setError("");

      const { data } = await api.delete(`/bookings/${bookingId}`);

      setBookings((previousBookings) =>
        previousBookings.filter((booking) => booking._id !== bookingId),
      );

      setConfirmBooking(null);

      showToast(data.message || "Booking removed successfully!", "success");
    } catch (e) {
      showToast(
        e.response?.data?.message || "Could not remove booking",
        "error",
      );
    } finally {
      setRemoving("");
    }
  };

  return (
    <main className="mx-auto px-5 py-12 sm:px-8">
      {/* <h1 className="max-w-7xl"></h1> */}

      {/* Header */}

      <p className="text-xs font-extrabold uppercase tracking-[.25em] text-red-700">
        My account
      </p>

      <h1 className="mt-2 text-4xl font-black">Welcome {user.name}</h1>

      {/* Account Summary */}

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <UserRound className="text-red-700" />

          <p className="mt-3 text-xs text-neutral-500">Account email</p>

          <p className="mt-1 break-all font-bold">{user.email}</p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <CalendarDays className="text-red-700" />

          <p className="mt-3 text-xs text-neutral-500">Test ride requests</p>

          <p className="mt-1 text-2xl font-black">{bookings.length}</p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <Heart className="text-red-700" />

          <p className="mt-3 text-xs text-neutral-500">Saved motorcycles</p>

          <p className="mt-1 text-2xl font-black">{wishlist.length}</p>
        </div>
      </div>

      {/* Test Ride Bookings */}

      <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-black">My test ride bookings</h2>

          <span className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-700">
            {bookings.length} Bookings
          </span>
        </div>

        {/* REMOVE BOOKING CONFIRMATION */}
        {confirmBooking && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
            onClick={() => {
              if (!removing) setConfirmBooking(null);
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
                Remove Booking?
              </h2>

              <p className="mt-2 text-center text-sm text-neutral-500">
                Are you sure you want to remove your test ride booking for{" "}
                <span className="font-bold text-neutral-900">
                  {confirmBooking.bike?.name || "this motorcycle"}
                </span>
                ?
              </p>

              {/* Buttons */}
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => removeBooking(confirmBooking._id)}
                  disabled={removing === confirmBooking._id}
                  className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {removing === confirmBooking._id
                    ? "Removing..."
                    : "Yes, Delete"}
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmBooking(null)}
                  disabled={removing === confirmBooking._id}
                  className="rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
                >
                  No, Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <p className="mt-5 text-sm text-neutral-500">
            Loading your bookings...
          </p>
        ) : bookings.length === 0 ? (
          <p className="mt-5 text-sm text-neutral-500">
            You have no bookings yet.{" "}
            <Link to="/" className="font-bold text-red-700 hover:underline">
              Explore motorcycles
            </Link>
          </p>
        ) : (
          <div className="mt-5 divide-y divide-neutral-100">
            {bookings.map((b) => (
              <div
                key={b._id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Bike Details */}

                <div className="flex items-center gap-4">
                  {b.bike?.image && (
                    <img
                      src={b.bike.image}
                      alt={b.bike.name}
                      className="h-20 w-24 rounded-xl object-cover"
                    />
                  )}

                  <div>
                    <p className="font-bold text-neutral-900">
                      {b.bike?.name || "Motorcycle"}
                    </p>

                    <p className="mt-1 text-xs text-neutral-500">
                      Preferred date:{" "}
                      {new Date(b.preferredDate).toLocaleDateString("en-IN")}
                    </p>

                    <p className="mt-1 text-xs text-neutral-500">
                      Booking ID: {b._id.slice(-8)}
                    </p>

                    {b.bike?.price && (
                      <p className="mt-1 text-sm font-semibold text-neutral-700">
                        ₹{Number(b.bike.price).toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status and Remove Button */}

                <div className="flex flex-wrap items-center gap-3">
                  <span className="w-fit rounded-full bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800">
                    {b.status}
                  </span>

                  <button
                    type="button"
                    disabled={removing === b._id}
                    onClick={() => setConfirmBooking(b)}
                    className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                    Remove Booking
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* TOAST NOTIFICATION */}

      {toast.show && (
        <div
          className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-3 rounded-xl px-6 py-4 shadow-xl transition-all duration-300 ${
            toast.type === "success"
              ? "border-l-4 border-green-600 bg-white text-green-700"
              : "border-l-4 border-red-600 bg-white text-red-700"
          }`}
        >
          <p className="text-sm font-semibold">{toast.message}</p>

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
            ✕
          </button>
        </div>
      )}

      {/* Wishlist */}

      <section className="mt-10">
        <h2 className="text-2xl font-black">My wishlist</h2>

        {wishlist.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">
            No saved motorcycles yet.
          </p>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((b) => (
              <Link
                to={`/bikes/${b._id}`}
                key={b._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <img
                  src={b.image}
                  alt={b.name}
                  className="h-44 w-full object-cover"
                />

                <div className="p-4">
                  <p className="font-black">{b.name}</p>

                  <p className="mt-1 text-sm text-neutral-500">
                    ₹{Number(b.price).toLocaleString("en-IN")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
