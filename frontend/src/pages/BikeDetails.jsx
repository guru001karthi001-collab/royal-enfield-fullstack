import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Gauge, Star } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function BikeDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bike, setBike] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [booking, setBooking] = useState({
    fullName: user?.name || "",
    phone: "",
    city: "",
    preferredDate: "",
    message: "",
  });

  // Auto close notification after 4 seconds
  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => {
      setNotice("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [notice]);
  const [review, setReview] = useState({ rating: 5, comment: "" });

  useEffect(() => {
    api
      .get(`/bikes/${id}`)
      .then(({ data }) => setBike(data))
      .catch(() => setError("Motorcycle not found"));

    api
      .get(`/reviews/${id}`)
      .then(({ data }) => setReviews(data))
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    setBooking((v) => ({
      ...v,
      fullName: user?.name || v.fullName,
    }));
  }, [user]);

  const submitBooking = async (e) => {
    e.preventDefault();
    setNotice("");

    // Login is required only when requesting a test ride.
    if (!user) {
      navigate("/login", {
        state: { from: `/bikes/${id}` },
      });
      return;
    }

    try {
      await api.post("/bookings", { ...booking, bikeId: id });

      setNotice("success: Test ride request submitted successfully!");

      setBooking((v) => ({
        ...v,
        phone: "",
        city: "",
        preferredDate: "",
        message: "",
      }));
    } catch (err) {
      setNotice(
        err.response?.data?.message ||
          "Could not submit booking. Please sign in again.",
      );
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();

    try {
      const { data } = await api.post(`/reviews/${id}`, review);

      setReviews((old) => [
        data,
        ...old.filter((x) => x.user?._id !== data.user?._id),
      ]);

      setReview((v) => ({ ...v, comment: "" }));
      setNotice("Thank you for your review.");
    } catch (err) {
      setNotice(
        err.response?.data?.message || "Please sign in to submit a review.",
      );
    }
  };

  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-20 text-red-700">{error}</main>
    );
  }

  if (!bike) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-20 text-neutral-500">
        Loading motorcycle...
      </main>
    );
  }

  const input =
    "w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-700";

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-neutral-500 hover:text-red-700"
      >
        <ArrowLeft size={16} /> Back to motorcycles
      </Link>

      <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
        <div className="overflow-hidden rounded-3xl bg-stone-200">
          <img
            className="aspect-[4/3] w-full object-cover"
            src={bike.image}
            alt={bike.name}
          />
        </div>

        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.25em] text-red-700">
            {bike.category}
          </p>

          <h1 className="mt-3 text-4xl font-black sm:text-6xl">{bike.name}</h1>

          <p className="mt-5 text-3xl font-black">
            ₹{Number(bike.price).toLocaleString("en-IN")}
          </p>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-sm">
            <Gauge size={17} className="text-red-700" />
            Engine: {bike.engine}
          </p>

          <p className="mt-7 leading-8 text-neutral-600">{bike.description}</p>

          <p className="mt-5 flex items-center gap-2 text-sm font-semibold">
            <Star size={16} className="fill-amber-400 text-amber-400" />
            {bike.averageRating || "No ratings"} ({bike.reviewCount || 0}{" "}
            reviews)
          </p>
        </div>
      </div>

      {/* Toast Notification */}
      {notice && (
        <div
          className={`fixed right-5 top-24 z-[9999] flex items-center gap-3 rounded-xl px-6 py-4 text-sm font-semibold text-white shadow-2xl animate-in slide-in-from-right duration-300 ${
            notice.startsWith("success:") ? "bg-green-600" : "bg-red-600"
          }`}
        >
          <span className="text-lg">
            {notice.startsWith("success:") ? "✓" : "!"}
          </span>

          <p>{notice.replace("success:", "").trim()}</p>

          <button
            onClick={() => setNotice("")}
            className="ml-3 text-lg font-bold hover:text-neutral-200"
          >
            ×
          </button>
        </div>
      )}

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        {/* Test Ride Form */}
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-black">Book a test ride</h2>

          <p className="mt-2 text-sm text-neutral-500">
            Choose a preferred date. Our showroom team can confirm your request.
          </p>

          <form onSubmit={submitBooking} className="mt-6 space-y-3">
            <input
              className={input}
              placeholder="Full name"
              required
              value={booking.fullName}
              onChange={(e) =>
                setBooking({ ...booking, fullName: e.target.value })
              }
            />

            <input
              className={input}
              placeholder="Phone number"
              required
              pattern="[0-9+ -]{8,15}"
              value={booking.phone}
              onChange={(e) =>
                setBooking({ ...booking, phone: e.target.value })
              }
            />

            <input
              className={input}
              placeholder="City"
              required
              value={booking.city}
              onChange={(e) => setBooking({ ...booking, city: e.target.value })}
            />

            <input
              className={input}
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              required
              value={booking.preferredDate}
              onChange={(e) =>
                setBooking({
                  ...booking,
                  preferredDate: e.target.value,
                })
              }
            />

            <textarea
              className={`${input} min-h-24`}
              placeholder="Message (optional)"
              value={booking.message}
              onChange={(e) =>
                setBooking({ ...booking, message: e.target.value })
              }
            />

            <button
              type="submit"
              className="w-full rounded-full bg-red-700 px-6 py-3.5 text-sm font-extrabold text-white hover:bg-red-800"
            >
              Request test ride
            </button>
          </form>
        </section>

        {/* Rider Reviews */}
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-black">Rider reviews</h2>

          {user ? (
            <form onSubmit={submitReview} className="mt-5 space-y-3">
              <select
                className={input}
                value={review.rating}
                onChange={(e) =>
                  setReview({
                    ...review,
                    rating: Number(e.target.value),
                  })
                }
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option value={n} key={n}>
                    {n} star{n > 1 ? "s" : ""}
                  </option>
                ))}
              </select>

              <textarea
                className={`${input} min-h-24`}
                placeholder="Share your experience..."
                required
                value={review.comment}
                onChange={(e) =>
                  setReview({ ...review, comment: e.target.value })
                }
              />

              <button className="rounded-full bg-neutral-950 px-5 py-3 text-sm font-bold text-white hover:bg-red-700">
                Submit review
              </button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-neutral-500">
              Sign in to write a review.
            </p>
          )}

          <div className="mt-6 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-neutral-500">
                No reviews yet. Be the first rider to review this motorcycle.
              </p>
            ) : (
              reviews.map((r) => (
                <article
                  key={r._id}
                  className="border-t border-neutral-100 pt-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold">{r.user?.name || "Rider"}</p>

                    <p className="text-sm text-amber-500">
                      {"★".repeat(r.rating)}
                      {"☆".repeat(5 - r.rating)}
                    </p>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-neutral-600">
                    {r.comment}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
