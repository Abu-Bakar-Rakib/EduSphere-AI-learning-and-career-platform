import { useEffect, useState } from "react";
import { SlidersHorizontal, RotateCcw, Tag, DollarSign } from "lucide-react";
import { fetchCategories } from "../services/courseService";
import "./Filters.css";

const PRICE_TIERS = [
  { label: "All Prices", min: "", max: "" },
  { label: "Free", min: "0", max: "0" },
  { label: "Under $50", min: "", max: "50" },
  { label: "$50 – $150", min: "50", max: "150" },
];

const Filters = ({ filters, setFilters, onReset }) => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load categories", err);
      setCategories([]);
    }
  };

  const hasFilters = Boolean(filters.category || filters.minPrice || filters.maxPrice);

  const isTierActive = (tier) =>
    String(filters.minPrice) === String(tier.min) &&
    String(filters.maxPrice) === String(tier.max);

  return (
    <aside className="filters-panel">
      <div className="filters-header">
        <div className="filters-title">
          <SlidersHorizontal size={16} />
          <h3>Refine Results</h3>
        </div>
        {hasFilters && onReset && (
          <button
            type="button"
            className="filters-reset-link"
            onClick={onReset}
            title="Clear all filters"
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* CATEGORY LIST */}
      <div className="filter-section">
        <div className="filter-section-label">
          <Tag size={13} />
          <span>Category</span>
        </div>
        <div className="filter-cat-list">
          <button
            type="button"
            className={`filter-cat-item ${filters.category === "" ? "active" : ""}`}
            onClick={() => setFilters({ ...filters, category: "" })}
          >
            <span className="cat-dot" />
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              className={`filter-cat-item ${filters.category === cat ? "active" : ""}`}
              onClick={() => setFilters({ ...filters, category: cat })}
            >
              <span className="cat-dot" />
              <span>{cat}</span>
            </button>
          ))}
        </div>
      </div>

      {/* PRICE TIERS & CUSTOM RANGE */}
      <div className="filter-section">
        <div className="filter-section-label">
          <DollarSign size={13} />
          <span>Price</span>
        </div>

        <div className="price-tier-grid">
          {PRICE_TIERS.map((tier) => (
            <button
              type="button"
              key={tier.label}
              className={`price-tier-pill ${isTierActive(tier) ? "active" : ""}`}
              onClick={() =>
                setFilters({
                  ...filters,
                  minPrice: tier.min,
                  maxPrice: tier.max,
                })
              }
            >
              {tier.label}
            </button>
          ))}
        </div>

        <div className="price-custom-row">
          <div className="price-input-box">
            <span>$</span>
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            />
          </div>
          <span className="price-dash">–</span>
          <div className="price-input-box">
            <span>$</span>
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            />
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Filters;
