import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Gauge,
  Star,
  CheckCircle,
  Package,
  Palette,
  Bike,
  Images,
} from "lucide-react";

import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function BikeDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bike, setBike] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [similarBikes, setSimilarBikes] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [booking, setBooking] = useState({
    fullName: user?.name || "",
    phone: "",
    city: "",
    preferredDate: "",
    message: "",
  });

  const [review, setReview] = useState({
    rating: 5,
    comment: "",
  });

  const input =
    "w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-700";

  // Auto close notification after 4 seconds
  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => {
      setNotice("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [notice]);

  // Fetch bike details
  useEffect(() => {
    setBike(null);
    setError("");
    setSelectedImage("");

    api
      .get(`/bikes/${id}`)
      .then(({ data }) => {
        setBike(data);
        setSelectedImage(data.image || "");
      })
      .catch(() => setError("Motorcycle not found"));

    api
      .get(`/reviews/${id}`)
      .then(({ data }) => setReviews(data))
      .catch(() => setReviews([]));

    // Fetch motorcycles for Similar Motorcycles section
    api
      .get("/bikes")
      .then(({ data }) => {
        setSimilarBikes(data);
      })
      .catch(() => setSimilarBikes([]));
  }, [id]);

  // Update logged-in user's name in booking form
  useEffect(() => {
    setBooking((v) => ({
      ...v,
      fullName: user?.name || v.fullName,
    }));
  }, [user]);

  // Test ride booking
  const submitBooking = async (e) => {
    e.preventDefault();
    setNotice("");

    if (!user) {
      navigate("/login", {
        state: { from: `/bikes/${id}` },
      });
      return;
    }

    try {
      await api.post("/bookings", {
        ...booking,
        bikeId: id,
      });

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

  // Submit rider review
  const submitReview = async (e) => {
    e.preventDefault();

    try {
      const { data } = await api.post(`/reviews/${id}`, review);

      setReviews((old) => [
        data,
        ...old.filter((x) => x.user?._id !== data.user?._id),
      ]);

      setReview((v) => ({
        ...v,
        comment: "",
      }));

      setNotice("success: Thank you for your review.");
    } catch (err) {
      setNotice(
        err.response?.data?.message ||
          "Please sign in to submit a review.",
      );
    }
  };

  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-20 text-red-700">
        {error}
      </main>
    );
  }

  if (!bike) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-20 text-neutral-500">
        Loading motorcycle...
      </main>
    );
  }

  // Gallery images
  const galleryImages = [
    bike.image,
    ...(Array.isArray(bike.gallery) ? bike.gallery : []),
  ].filter(Boolean);

  // Similar motorcycles from the same category
  const relatedBikes = similarBikes
    .filter(
      (item) =>
        item._id !== bike._id &&
        item.category === bike.category,
    )
    .slice(0, 3);

  // Technical specifications
  const specifications = [
    ["Engine", bike.engine],
    ["Maximum Power", bike.specifications?.maxPower],
    ["Maximum Torque", bike.specifications?.maxTorque],
    ["Transmission", bike.specifications?.transmission],
    ["Fuel Tank", bike.specifications?.fuelTank],
    ["Brakes", bike.specifications?.brakes],
    ["ABS", bike.specifications?.abs],
    ["Mileage", bike.specifications?.mileage],
    ["Weight", bike.specifications?.weight],
  ].filter((item) => item[1]);

  const features = Array.isArray(bike.features)
    ? bike.features
    : [];

  const colors = Array.isArray(bike.colors)
    ? bike.colors
    : [];

  const includedItems = Array.isArray(bike.includedItems)
    ? bike.includedItems
    : [];

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">

      {/* Back Button */}
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-neutral-500 hover:text-red-700"
      >
        <ArrowLeft size={16} />
        Back to motorcycles
      </Link>

      {/* Main Bike Details */}
      <div className="grid gap-10 lg:grid-cols-2 lg:items-start">

        {/* Main Image */}
        <div>
          <div className="overflow-hidden rounded-3xl bg-stone-200">
            <img
              className="aspect-[4/3] w-full object-cover"
              src={selectedImage || bike.image}
              alt={bike.name}
            />
          </div>

          {/* Image Gallery */}
          {galleryImages.length > 1 && (
            <div className="mt-4">
              <div className="mb-3 flex items-center gap-2">
                <Images size={18} className="text-red-700" />
                <h3 className="font-bold">Bike Gallery</h3>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-3">
                {galleryImages.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(image)}
                    className={`shrink-0 overflow-hidden rounded-xl border-2 ${
                      selectedImage === image
                        ? "border-red-700"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${bike.name} view ${index + 1}`}
                      className="h-20 w-28 object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bike Information */}
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.25em] text-red-700">
            {bike.category}
          </p>

          <h1 className="mt-3 text-4xl font-black sm:text-6xl">
            {bike.name}
          </h1>

          <p className="mt-5 text-3xl font-black">
            ₹{Number(bike.price).toLocaleString("en-IN")}
          </p>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-sm">
            <Gauge size={17} className="text-red-700" />
            Engine: {bike.engine}
          </p>

          <p className="mt-7 leading-8 text-neutral-600">
            {bike.description || "No description available."}
          </p>

          <p className="mt-5 flex items-center gap-2 text-sm font-semibold">
            <Star
              size={16}
              className="fill-amber-400 text-amber-400"
            />

            {bike.averageRating || "No ratings"} (
            {bike.reviewCount || 0} reviews)
          </p>

          {/* Stock Information */}
          {/* <div className="mt-5">
            {Number(bike.stock) > 0 ? (
              <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-bold text-green-700">
                In Stock: {bike.stock} available
              </span>
            ) : (
              <span className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-700">
                Currently Out of Stock
              </span>
            )}
          </div> */}
        </div>
      </div>

      {/* Toast Notification */}
      {notice && (
        <div
          className={`fixed right-5 top-24 z-[9999] flex items-center gap-3 rounded-xl px-6 py-4 text-sm font-semibold text-white shadow-2xl animate-in slide-in-from-right duration-300 ${
            notice.startsWith("success:")
              ? "bg-green-600"
              : "bg-red-600"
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

      {/* Key Features */}
      {features.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-center gap-3">
            <CheckCircle className="text-red-700" size={25} />

            <div>
              <h2 className="text-3xl font-black">
                Key Features
              </h2>

              <p className="mt-1 text-sm text-neutral-500">
                Explore the highlights of this motorcycle.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={`${feature}-${index}`}
                className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-5"
              >
                <CheckCircle
                  size={20}
                  className="shrink-0 text-green-600"
                />

                <p className="text-sm font-semibold">
                  {feature}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Available Colours */}
      {colors.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-center gap-3">
            <Palette className="text-red-700" size={25} />

            <div>
              <h2 className="text-3xl font-black">
                Available Colours
              </h2>

              <p className="mt-1 text-sm text-neutral-500">
                Choose your favourite colour.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {colors.map((color, index) => (
              <div
                key={`${color}-${index}`}
                className="rounded-full border border-neutral-200 bg-white px-5 py-3 text-sm font-bold shadow-sm"
              >
                {color}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* What's Included */}
      {includedItems.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-center gap-3">
            <Package className="text-red-700" size={25} />

            <div>
              <h2 className="text-3xl font-black">
                What's Included?
              </h2>

              <p className="mt-1 text-sm text-neutral-500">
                Items included with this motorcycle.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {includedItems.map((item, index) => (
              <div
                key={`${item}-${index}`}
                className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-5"
              >
                <CheckCircle
                  size={20}
                  className="shrink-0 text-green-600"
                />

                <p className="text-sm font-semibold">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Similar Motorcycles */}
      {relatedBikes.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-center gap-3">
            <Bike className="text-red-700" size={25} />

            <div>
              <h2 className="text-3xl font-black">
                Similar Motorcycles
              </h2>

              <p className="mt-1 text-sm text-neutral-500">
                Explore more motorcycles in the same category.
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedBikes.map((item) => (
              <Link
                key={item._id}
                to={`/bikes/${item._id}`}
                className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="overflow-hidden bg-stone-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-red-700">
                    {item.category}
                  </p>

                  <h3 className="mt-2 text-xl font-black">
                    {item.name}
                  </h3>

                  <p className="mt-2 text-sm text-neutral-500">
                    Engine: {item.engine}
                  </p>

                  <p className="mt-3 text-xl font-black">
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </p>

                  <span className="mt-4 inline-block text-sm font-bold text-red-700">
                    View Details →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Test Ride and Reviews */}
      <div className="mt-16 grid gap-8 lg:grid-cols-2">

        {/* Test Ride Form */}
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-black">
            Book a test ride
          </h2>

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
                setBooking({
                  ...booking,
                  fullName: e.target.value,
                })
              }
            />

            <input
              className={input}
              placeholder="Phone number"
              required
              pattern="[0-9+ -]{8,15}"
              value={booking.phone}
              onChange={(e) =>
                setBooking({
                  ...booking,
                  phone: e.target.value,
                })
              }
            />

            <input
              className={input}
              placeholder="City"
              required
              value={booking.city}
              onChange={(e) =>
                setBooking({
                  ...booking,
                  city: e.target.value,
                })
              }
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
                setBooking({
                  ...booking,
                  message: e.target.value,
                })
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
          <h2 className="text-2xl font-black">
            Rider reviews
          </h2>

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
                  setReview({
                    ...review,
                    comment: e.target.value,
                  })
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
                    <p className="font-bold">
                      {r.user?.name || "Rider"}
                    </p>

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