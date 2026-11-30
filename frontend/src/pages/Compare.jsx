import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, X } from "lucide-react";

export default function Compare() {
  const [bikes, setBikes] = useState([]);

  useEffect(() => {
    try {
      const savedBikes = JSON.parse(
        localStorage.getItem("compareBikes") || "[]"
      );

      setBikes(savedBikes);
    } catch {
      setBikes([]);
    }
  }, []);

  const removeBike = (id) => {
    const updatedBikes = bikes.filter(
      (bike) => bike._id !== id
    );

    setBikes(updatedBikes);

    localStorage.setItem(
      "compareBikes",
      JSON.stringify(updatedBikes)
    );
  };

  const clearComparison = () => {
    setBikes([]);
    localStorage.removeItem("compareBikes");
  };

  const comparisonDetails = [
    {
      label: "Category",
      value: (bike) => bike.category || "N/A",
    },
    {
      label: "Engine",
      value: (bike) => bike.engine || "N/A",
    },
    {
      label: "Price",
      value: (bike) =>
        `₹${Number(bike.price).toLocaleString("en-IN")}`,
    },
    {
      label: "Description",
      value: (bike) => bike.description || "No description available",
    },
    {
      label: "Featured",
      value: (bike) => bike.featured ? "Yes" : "No",
    },
  ];

  return (
    <section className="min-h-screen bg-stone-50 px-5 py-12 sm:px-8">

      <div className="mx-auto max-w-7xl">

        {/* Header */}

        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <Link
              to="/"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-red-700 hover:text-red-900"
            >
              <ArrowLeft size={17} />
              Back to motorcycles
            </Link>

            <h1 className="text-6xl font-black sm:text-5xl">
              Compare Bikes
            </h1>

            <p className="mt-3 text-sm text-neutral-500">
              Compare your favourite motorcycles side by side.
            </p>
          </div>

          {bikes.length > 0 && (
            <button
              onClick={clearComparison}
              className="rounded-xl border border-red-200 px-5 py-3 text-sm font-bold text-red-700 hover:bg-red-50"
            >
              Clear All
            </button>
          )}

        </div>

        {/* Empty State */}

        {bikes.length < 2 ? (

          <div className="rounded-3xl border border-dashed border-neutral-300 bg-white p-12 text-center">

            <h2 className="text-2xl font-black">
              Select at least 2 motorcycles
            </h2>

            <p className="mt-3 text-sm text-neutral-500">
              Go back and select motorcycles to compare their details.
            </p>

            <Link
              to="/"
              className="mt-6 inline-block rounded-xl bg-red-700 px-6 py-3 text-sm font-bold text-white hover:bg-red-800"
            >
              Explore Motorcycles
            </Link>

          </div>

        ) : (

          /* Comparison Table */

          <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">

            <table className="w-full min-w-[750px] border-collapse text-left">

              <thead>

                <tr className="border-b border-neutral-200">

                  <th className="w-48 bg-stone-100 p-5 text-sm font-black">
                    Specifications
                  </th>

                  {bikes.map((bike) => (

                    <th key={bike._id} className="p-5">

                      <div className="relative">

                        <button
                          onClick={() => removeBike(bike._id)}
                          className="absolute right-0 top-0 rounded-full bg-red-50 p-2 text-red-700 hover:bg-red-100"
                          title="Remove bike"
                        >
                          <X size={16} />
                        </button>

                        <img
                          src={bike.image}
                          alt={bike.name}
                          className="block h-full w-full object-cover"
                        />

                        <h2 className="text-lg font-black">
                          {bike.name}
                        </h2>

                        <p className="mt-2 text-xl font-black text-red-700">
                          ₹{Number(bike.price).toLocaleString("en-IN")}
                        </p>

                        <Link
                          to={`/bikes/${bike._id}`}
                          className="mt-3 inline-block text-xs font-bold text-neutral-600 underline"
                        >
                          View Details
                        </Link>

                      </div>

                    </th>

                  ))}

                </tr>

              </thead>

              <tbody>

                {comparisonDetails.map((detail) => (

                  <tr
                    key={detail.label}
                    className="border-b border-neutral-100"
                  >

                    <td className="bg-stone-50 p-5 text-sm font-bold">
                      {detail.label}
                    </td>

                    {bikes.map((bike) => (

                      <td
                        key={bike._id}
                        className="p-5 text-sm text-neutral-600"
                      >
                        {detail.value(bike)}
                      </td>

                    ))}

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </section>
  );
}