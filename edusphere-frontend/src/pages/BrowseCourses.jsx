import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  BookOpen,
  X,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Search,
  Sparkles,
  LayoutGrid,
  List as ListIcon,
  ArrowUpDown
} from "lucide-react";
import CourseCard from "../components/CourseCard";
import Filters from "../components/Filters";
import { fetchCourses, fetchCategories } from "../services/courseService";
import "./browseCourses.css";

function BrowseCourses() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const searchQuery = (searchParams.get("search") || searchParams.get("q") || "").trim();
  const initialCategory = searchParams.get("category") || "";

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'list'
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    category: initialCategory,
    minPrice: "",
    maxPrice: "",
    sort: "",
  });

  useEffect(() => {
    fetchCategories()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Sync category param with filters
  useEffect(() => {
    if (initialCategory && initialCategory !== filters.category) {
      setFilters((prev) => ({ ...prev, category: initialCategory }));
      setPage(0);
    }
  }, [initialCategory]);

  useEffect(() => {
    setPage(0);
  }, [searchQuery]);

  useEffect(() => {
    loadCourses();
  }, [page, filters, searchQuery]);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await fetchCourses({
        page,
        size: 9,
        category: filters.category || null,
        minPrice: filters.minPrice || null,
        maxPrice: filters.maxPrice || null,
        sort: filters.sort || null,
        search: searchQuery || null,
      });

      const list = data?.courses || data?.content || [];
      setCourses(list);
      setTotalPages(data?.totalPages || 0);
      setTotalCount(data?.totalElements ?? list.length);
    } catch (error) {
      console.error("Failed to load courses", error);
      setCourses([]);
      setTotalPages(0);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (localSearch.trim()) {
      params.set("search", localSearch.trim());
    } else {
      params.delete("search");
      params.delete("q");
    }
    setPage(0);
    navigate(`/browse${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const handleClearSearch = () => {
    setLocalSearch("");
    const params = new URLSearchParams(searchParams);
    params.delete("search");
    params.delete("q");
    setPage(0);
    const queryString = params.toString();
    navigate(`/browse${queryString ? `?${queryString}` : ""}`);
  };

  const handleClearFilters = () => {
    setLocalSearch("");
    setFilters({
      category: "",
      minPrice: "",
      maxPrice: "",
      sort: "",
    });
    setPage(0);
    navigate("/browse");
  };

  const hasActiveFilters = Boolean(
    filters.category || filters.minPrice || filters.maxPrice || filters.sort || searchQuery
  );

  return (
    <div className="ed-browse-page">
      {/* ================= HERO DISCOVERY HEADER ================= */}
      <section className="ed-browse-hero">
        <div className="ed-browse-hero-inner">
          <div className="ed-hero-top-row">
            <div className="ed-hero-copy">
              <span className="ed-catalog-badge">
                <Sparkles size={13} />
                <span>CURATED CATALOG • {totalCount || "40+"} COURSES</span>
              </span>
              <h1>Explore Courses</h1>
              <p>
                Master in-demand engineering, AI, cloud, and design skills with hands-on projects
                and verified credentials.
              </p>
            </div>

            {/* INLINE SEARCH BAR */}
            <form className="ed-browse-search-box" onSubmit={handleSearchSubmit}>
              <Search size={17} className="ed-search-icon" />
              <input
                type="text"
                placeholder="Search React, Python, AI, System Design..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
              {localSearch && (
                <button
                  type="button"
                  className="ed-search-clear"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
              <button type="submit" className="ed-search-submit">
                Search
              </button>
            </form>
          </div>

          {/* QUICK CATEGORY PILLS */}
          {categories.length > 0 && (
            <div className="ed-quick-cats-bar">
              <button
                type="button"
                className={`ed-quick-cat-pill ${filters.category === "" ? "active" : ""}`}
                onClick={() => {
                  setFilters({ ...filters, category: "" });
                  setPage(0);
                }}
              >
                All Courses
              </button>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  className={`ed-quick-cat-pill ${filters.category === cat ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, category: cat });
                    setPage(0);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* ACTIVE FILTER TAGS */}
          {hasActiveFilters && (
            <div className="ed-active-filters-row">
              <span className="ed-filter-label">Active:</span>
              {searchQuery && (
                <span className="ed-tag-pill">
                  Query: "{searchQuery}"
                  <button onClick={handleClearSearch} aria-label="Remove search filter">
                    <X size={12} />
                  </button>
                </span>
              )}
              {filters.category && (
                <span className="ed-tag-pill">
                  {filters.category}
                  <button
                    onClick={() => {
                      setFilters({ ...filters, category: "" });
                      setPage(0);
                      const params = new URLSearchParams(searchParams);
                      params.delete("category");
                      navigate(`/browse${params.toString() ? `?${params.toString()}` : ""}`);
                    }}
                    aria-label="Remove category filter"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}
              {filters.minPrice && (
                <span className="ed-tag-pill">
                  Min: ${filters.minPrice}
                  <button onClick={() => { setFilters({ ...filters, minPrice: "" }); setPage(0); }}>
                    <X size={12} />
                  </button>
                </span>
              )}
              {filters.maxPrice && (
                <span className="ed-tag-pill">
                  Max: ${filters.maxPrice}
                  <button onClick={() => { setFilters({ ...filters, maxPrice: "" }); setPage(0); }}>
                    <X size={12} />
                  </button>
                </span>
              )}
              <button className="ed-btn-reset-filters" onClick={handleClearFilters}>
                Reset all
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ================= MAIN TWO-COLUMN CONTAINER ================= */}
      <div className="ed-browse-container">
        {/* SIDEBAR FILTERS */}
        <aside className={`ed-browse-sidebar ${mobileFiltersOpen ? "open" : ""}`}>
          <Filters
            filters={filters}
            setFilters={(next) => {
              setPage(0);
              setFilters(next);
            }}
            onReset={handleClearFilters}
          />
        </aside>

        {/* COURSES LIST SECTION */}
        <main className="ed-browse-results">
          {/* RESULTS TOOLBAR */}
          <div className="ed-results-bar">
            <div className="ed-results-left">
              <button
                type="button"
                className="ed-mobile-filter-btn"
                onClick={() => setMobileFiltersOpen((v) => !v)}
              >
                <SlidersHorizontal size={15} />
                <span>Filters</span>
              </button>
              <span className="ed-results-count">
                {loading
                  ? "Searching catalog..."
                  : totalCount === 0
                  ? "0 courses found"
                  : `Showing ${courses.length} of ${totalCount} courses`}
              </span>
            </div>

            <div className="ed-results-controls">
              {/* View Switcher */}
              <div className="ed-view-toggle" role="group" aria-label="View mode">
                <button
                  type="button"
                  className={viewMode === "grid" ? "active" : ""}
                  onClick={() => setViewMode("grid")}
                  title="Grid view"
                  aria-label="Grid view"
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  className={viewMode === "list" ? "active" : ""}
                  onClick={() => setViewMode("list")}
                  title="Compact list view"
                  aria-label="List view"
                >
                  <ListIcon size={15} />
                </button>
              </div>

              {/* Sort Dropdown */}
              <div className="ed-quick-sort">
                <ArrowUpDown size={14} className="ed-sort-icon" />
                <select
                  id="ed-sort-select"
                  value={filters.sort}
                  onChange={(e) => {
                    setPage(0);
                    setFilters({ ...filters, sort: e.target.value });
                  }}
                >
                  <option value="">Recommended</option>
                  <option value="price,asc">Price: Low to High</option>
                  <option value="price,desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="ed-courses-grid">
              {[...Array(6)].map((_, idx) => (
                <div key={idx} className="ed-skeleton-card" />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="ed-no-courses-card">
              <div className="ed-empty-icon-wrap">
                <BookOpen size={36} />
              </div>
              <h3>
                {searchQuery
                  ? `No courses found matching "${searchQuery}"`
                  : "No courses match your filters"}
              </h3>
              <p>
                {searchQuery
                  ? "Try checking for spelling errors, using broader keywords (e.g. 'React', 'Python', 'AI'), or clearing filters."
                  : "Try adjusting your price range or selecting another category to explore available courses."}
              </p>
              <button className="ed-btn-primary" onClick={handleClearFilters}>
                Reset all filters
              </button>
            </div>
          ) : (
            <div className={`ed-courses-grid ${viewMode === "list" ? "list-mode" : ""}`}>
              {courses.map((course) => (
                <CourseCard key={course.courseId || course.id} course={course} />
              ))}
            </div>
          )}

          {/* NUMBERED PAGINATION */}
          {totalPages > 1 && (
            <div className="ed-pagination-bar">
              <button
                className="ed-page-nav-btn"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
                <span>Prev</span>
              </button>

              <div className="ed-page-numbers">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    className={`ed-page-num ${page === i ? "active" : ""}`}
                    onClick={() => setPage(i)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <button
                className="ed-page-nav-btn"
                disabled={page === totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                aria-label="Next page"
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default BrowseCourses;
