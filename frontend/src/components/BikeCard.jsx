import { useNavigate, Link } from "react-router-dom";
import { ArrowUpRight, Heart, Gauge } from "lucide-react";

export default function BikeCard({
  bike,
  saved,
  onWishlist,
  selected,
  onCompare,
}) {
  const navigate = useNavigate();

  // Navigate when clicking the card
  const handleCardClick = () => {
    navigate(`/bikes/${bike._id}`);
  };

  return (
    <article
      onClick={handleCardClick}
      className="group cursor-pointer overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative overflow-hidden bg-stone-100">
        <img
          className="h-80 w-full object-cover transition duration-700 group-hover:scale-105"
          src={bike.image}
          alt={bike.name}
          loading="lazy"
        />

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onWishlist?.(bike._id);
          }}
          aria-label="Toggle wishlist"
          className={`absolute right-4 top-4 rounded-full p-3 shadow ${
            saved ? "bg-red-700 text-white" : "bg-white text-neutral-800"
          }`}
        >
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>

        {/* Featured Badge */}
        {bike.featured && (
          <span className="absolute left-4 top-4 rounded-full bg-neutral-950 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
            Featured
          </span>
        )}
      </div>

      <div className="p-5">
        <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-red-700">
          {bike.category}
        </p>

        <h3 className="mt-2 text-xl font-black">{bike.name}</h3>

        <p className="mt-2 flex items-center gap-2 text-xs text-neutral-500">
          <Gauge size={14} /> {bike.engine}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <p className="text-lg font-black">
            ₹{Number(bike.price).toLocaleString("en-IN")}
          </p>

          {/* Explore Button */}
          <Link
            className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700"
            to={`/bikes/${bike._id}`}
            onClick={(e) => e.stopPropagation()}
          >
            Explore <ArrowUpRight size={14} />
          </Link>
        </div>

        {/* Compare Checkbox */}
        <label
          onClick={(e) => e.stopPropagation()}
          className="flex w-full cursor-pointer items-center gap-2 text-xs font-semibold text-neutral-500"
        >
          <input
            type="checkbox"
            checked={!!selected}
            onChange={() => onCompare?.(bike)}
            className="accent-red-700"
          />
          Add to compare
        </label>
      </div>
    </article>
  );
}
