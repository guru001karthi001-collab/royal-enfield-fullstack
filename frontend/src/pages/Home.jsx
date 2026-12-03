import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Route,
  Search,
  MapPin,
  Phone,
  Mail,
  Clock,
} from "lucide-react";
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import BikeCard from "../components/BikeCard";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [bikes, setBikes] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [wishlist, setWishlist] = useState([]);

  // Toast Notification State
  const [toast, setToast] = useState(null);

  // Automatically hide toast after 5 seconds
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 6000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Hero Slider Images
  const heroImages = [
    "https://images.unsplash.com/photo-1606458614419-598d5966c515?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",

    "https://images.unsplash.com/photo-1622185135505-2d795003994a?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",

    "https://images.unsplash.com/photo-1650206748193-a7a970c833da?q=80&w=1496&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",

    "https://plus.unsplash.com/premium_photo-1661869085660-3252fcd3e505?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
  ];

  // Current Slider Image
  const [currentImage, setCurrentImage] = useState(0);

  // Compare State
  const [compare, setCompare] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("compareBikes") || "[]");
    } catch {
      return [];
    }
  });

  const handleGetDirections = () => {
    const destination = "Dharmapuri, Tamil Nadu";

    // Open Google Maps immediately in a new tab
    const mapWindow = window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=driving`,
      "_blank",
    );

    // Check whether popup was blocked
    if (!mapWindow) {
      alert("Please allow popups for this website.");
      return;
    }

    if (!navigator.geolocation) {
      alert("Location is not supported by your browser.");
      return;
    }

    // Get current location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        const mapUrl = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${encodeURIComponent(destination)}&travelmode=driving`;

        // Update the new tab with the actual route
        mapWindow.location.href = mapUrl;
      },
      (error) => {
        console.log(error.message);
        alert("Please allow location access to get directions.");
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  };

  const navigate = useNavigate();
  const { user } = useAuth();

  // Automatic Image Slider - Every 3 Seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % heroImages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Save Compare Data
  useEffect(() => {
    localStorage.setItem("compareBikes", JSON.stringify(compare));
  }, [compare]);

  // Get Motorcycles From Backend
  useEffect(() => {
    api
      .get("/bikes")
      .then(({ data }) => setBikes(data))
      .catch(() =>
        setError("Could not load motorcycles. Check backend and MongoDB."),
      );
  }, []);

  // Wishlist
  useEffect(() => {
    if (!user) {
      setWishlist([]);
      return;
    }

    try {
      setWishlist(
        JSON.parse(localStorage.getItem(`wishlist-${user.id}`) || "[]"),
      );
    } catch {
      setWishlist([]);
    }
  }, [user]);

  // Categories
  const categories = useMemo(
    () => ["All", ...new Set(bikes.map((b) => b.category).filter(Boolean))],
    [bikes],
  );

  // Search, Category Filter and Sorting
  const filtered = useMemo(
    () =>
      bikes
        .filter(
          (b) =>
            (category === "All" || b.category === category) &&
            b.name.toLowerCase().includes(search.toLowerCase()),
        )
        .sort((a, b) =>
          sort === "price-low"
            ? a.price - b.price
            : sort === "price-high"
              ? b.price - a.price
              : 0,
        ),
    [bikes, category, search, sort],
  );

  // Toggle Wishlist
  const toggleWishlist = (id) => {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    const next = wishlist.includes(id)
      ? wishlist.filter((x) => x !== id)
      : [...wishlist, id];

    setWishlist(next);
    localStorage.setItem(`wishlist-${user.id}`, JSON.stringify(next));
  };

  // Toggle Compare
  // Toggle Compare
  const toggleCompare = (bike) => {
    setCompare((prev) => {
      const alreadySelected = prev.some((item) => item._id === bike._id);

      if (alreadySelected) {
        return prev.filter((item) => item._id !== bike._id);
      }

      if (prev.length >= 3) {
        setToast({
          id: Date.now(),
          message: "You can compare a maximum of 3 motorcycles!",
        });

        return prev;
      }

      return [...prev, bike];
    });
  };

  return (
    <>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed right-5 top-24 z-[9999] animate-in slide-in-from-right duration-300">
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-white px-5 py-4 shadow-2xl">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-red-700">
              !
            </div>

            <div>
              <p className="text-sm font-bold text-neutral-900">
                Compare Limit Reached
              </p>

              <p className="mt-1 text-xs text-neutral-600">{toast.message}</p>
            </div>

            <button
              onClick={() => setToast(null)}
              className="ml-2 text-lg font-bold text-neutral-400 hover:text-red-700"
            >
              ×
            </button>
          </div>
        </div>
      )}
      {/* HERO SECTION WITH AUTOMATIC IMAGE SLIDER */}

      <section className="isolate min-h-[610px] w-full max-w-full mt-20 overflow-hidden bg-neutral-950 text-white sm:min-h-[680px]">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div
            className="flex h-full w-[400%] transition-transform duration-1000 ease-in-out"
            style={{
              transform: `translateX(-${currentImage * 25}%)`,
            }}
          >
            {heroImages.map((image, index) => (
              <div key={index} className="h-full w-1/4 shrink-0">
                <img
                  src={image}
                  alt={`Motorcycle slide ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
        {/* Dark Gradient */}
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/65 via-black/30 to-transparent" />
        {/* Hero Content */}
        <div className="relative z-20 flex min-h-[610px] max-w-7xl items-center px-5 py-20 sm:min-h-[680px] sm:px-8">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.28em] text-red-300">
              <Route size={16} /> Pure motorcycling
            </p>

            <h1 className="text-5xl font-black uppercase leading-[.98] tracking-tight sm:text-7xl">
              Made for
              <br />
              the open
              <br />
              road.
            </h1>

            <p className="mt-7 max-w-md text-base leading-7 text-white/75">
              Explore motorcycles, discover your next ride and book a test ride.
            </p>

            <a
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-red-700 px-7 py-4 text-sm font-extrabold text-white hover:bg-red-600"
              href="#motorcycles"
            >
              Explore motorcycles <ArrowRight size={17} />
            </a>
          </div>
        </div>

        {/* Image Navigation Buttons - Bottom Left */}
        <div className="absolute bottom-8 left-5 z-10 flex items-center gap-5 sm:left-8">
          {heroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImage(index)}
              aria-label={`Show image ${index + 1}`}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                currentImage === index
                  ? "w-10 bg-red-600"
                  : "w-2.5 bg-white hover:bg-red-400"
              }`}
            />
          ))}
        </div>
      </section>

      <section
        id="motorcycles"
        className="mx-auto w-full max-w-screen-3xl overflow-hidden px-3 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-neutral-200 pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[.25em] text-red-700">
              Find your ride
            </p>

            <h2 className="text-4xl font-black sm:text-5xl">Our motorcycles</h2>
          </div>

          <p className="max-w-sm text-sm leading-6 text-neutral-500">
            Explore the catalogue and compare up to three motorcycles.
          </p>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="mb-10 grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-[1fr_190px_190px]">
          <label className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
              size={17}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search motorcycles...."
              className="w-full rounded-xl border border-neutral-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-red-700"
            />
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm"
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm"
          >
            <option value="featured">Featured first</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* MOTORCYCLE CARDS */}

        {!error && filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
            No motorcycles match your search.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((b) => (
              <BikeCard
                key={b._id}
                bike={b}
                saved={wishlist.includes(b._id)}
                onWishlist={toggleWishlist}
                selected={compare.some((x) => x._id === b._id)}
                onCompare={toggleCompare}
              />
            ))}
          </div>
        )}

        {/* COMPARE MOTORCYCLES */}

        {compare.length > 0 && (
          <div className="mt-5 rounded-2xl w-full h-[600px] border border-neutral-200 bg-white p-5">
            {/* Header */}
            <div className="  flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-black">
                  Compare motorcycles ({compare.length}/3)
                </h3>

                <p className="mt-1 text-xs text-neutral-500">
                  Select up to 3 motorcycles to compare.
                </p>
              </div>

              <button
                onClick={() => navigate("/compare")}
                disabled={compare.length < 2}
                className="w-fit rounded-xl bg-red-700 px-6 py-4 text-sm font-bold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
              >
                Compare Bikes ({compare.length})
              </button>
            </div>

            {/* Selected Bike Cards */}
            <div className="grid grid-cols-1 h-[520px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {compare.map((b) => (
                <div
                  key={b._id}
                  className="overflow-hidden rounded-xl border border-neutral-200 bg-stone-50"
                >
                  {/* Full Width Bike Image */}
                  <div className="h-[380px] w-full overflow-hidden">
                    <img
                      src={b.image}
                      alt={b.name}
                      className="block h-[400px] w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>

                  {/* Bike Details */}
                  <div className="p-5 ml ">
                    <p className="font-bold text-neutral-900">{b.name}</p>

                    <p className="mt-1 text-sm text-neutral-500">{b.engine}</p>

                    <p className="mt-1 font-black text-neutral-900">
                      ₹{Number(b.price).toLocaleString("en-IN")}
                    </p>

                    <button
                      onClick={() => toggleCompare(b)}
                      className="mt-3 text-xs font-bold text-red-700 transition hover:text-red-900"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* STORY SECTION */}

      <section
        className="bg-neutral-950 px-5 py-20  text-center text-white sm:px-8"
        id="story"
      >
        <p className="mb-4 text-xs font-extrabold uppercase tracking-[.28em] text-red-300">
          Since 1901
        </p>

        <h2 className="mx-auto max-w-3xl text-4xl font-black sm:text-6xl">
          Leave the ordinary behind.
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/60">
          An independent educational showroom demo inspired by the spirit of
          motorcycling
        </p>
      </section>

      {/* FOOTER */}

      <footer id="contact" className="bg-black px-5 py-14 text-white sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* About */}
          <div>
            <h3 className="text-xl font-black uppercase tracking-wide">
              Your Showroom
            </h3>
            <p className="mt-4 text-sm leading-6 text-white/60">
              Explore motorcycles, discover your next ride and book a test ride
              with us.
            </p>

            {/* Social Media */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="rounded-full bg-white/10 p-2.5 transition hover:bg-red-700"
              >
                <FaFacebookF size={18} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="rounded-full bg-white/10 p-2.5 transition hover:bg-red-700"
              >
                <FaInstagram size={18} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="rounded-full bg-white/10 p-2.5 transition hover:bg-red-700"
              >
                <FaTwitter size={18} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="rounded-full bg-white/10 p-2.5 transition hover:bg-red-700"
              >
                <FaYoutube size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-extrabold uppercase tracking-[.2em] text-red-300">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-white/60">
              <li>
                <a href="#motorcycles" className="hover:text-white">
                  Motorcycles
                </a>
              </li>
              <li>
                <a href="#story" className="hover:text-white">
                  Our Story
                </a>
              </li>
              <li>
                <a href="/compare" className="hover:text-white">
                  Compare Bikes
                </a>
              </li>
              <li>
                <a href="/login" className="hover:text-white">
                  Login
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-extrabold uppercase tracking-[.2em] text-red-300">
              Contact Us
            </h4>
            <ul className="mt-4 space-y-4 text-sm text-white/60">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-red-500" />
                <span>
                  147, Main Road, Dharmapuri,
                  <br />
                  Your City, Tamil Nadu - 000000
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-red-500" />
                <a href="tel:+910000000000" className="hover:text-white">
                  +91 99764 87563
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-red-500" />
                <a
                  href="mailto:info@yourshowroom.com"
                  className="hover:text-white"
                >
                  info@yourshowroom.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock size={18} className="shrink-0 text-red-500" />
                <span>Mon - Sat: 9:00 AM - 7:00 PM</span>
              </li>
            </ul>
          </div>

          {/* Location Map */}
          {/* <div>
            <h4 className="text-sm font-extrabold uppercase tracking-[.2em] text-red-300">
              Our Location
            </h4>
            <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
              <iframe
                title="Showroom location"
                src="https://www.google.com/maps?q=Dharmapuri,Tamil Nadu&output=embed"
                width="100%"
                height="180"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Dharmapuri,Tamil Nadu"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-red-400 hover:text-red-300"
            >
              Get directions <ArrowRight size={15} />
            </a>
          </div> */}

          {/* Location Map */}
          <div>
            <h4 className="text-sm font-extrabold uppercase tracking-[.2em] text-red-300">
              Our Location
            </h4>

            <p className="mt-4 text-sm leading-6 text-white/60">
              Visit our showroom and explore your favourite motorcycles.
            </p>

            {/* <button
              onClick={() => {
                if (!navigator.geolocation) {
                  alert("Location is not supported by your browser.");
                  return;
                }

                // Open a new tab before requesting location permission
                const mapWindow = window.open("about:blank", "_blank");

                navigator.geolocation.getCurrentPosition(
                  (position) => {
                    const { latitude, longitude } = position.coords;

                    const destination = "Dharmapuri, Tamil Nadu";

                    const mapUrl = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${encodeURIComponent(destination)}&travelmode=driving`;

                    if (mapWindow) {
                      mapWindow.location.href = mapUrl;
                    }
                  },
                  () => {
                    if (mapWindow) mapWindow.close();
                    alert("Please allow location access to get directions.");
                  },
                  {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0,
                  },
                );
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-600"
            >
              <MapPin size={17} />
              Get Directions
              <ArrowRight size={15} />
            </button> */}

            <button
              onClick={handleGetDirections}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-600"
            >
              <MapPin size={17} />
              Get Directions
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Bottom line */}
        <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 pt-6 text-center text-xs text-white/50">
          Unofficial educational project. Not affiliated with Royal Enfield.
        </div>
      </footer>
    </>
  );
}
