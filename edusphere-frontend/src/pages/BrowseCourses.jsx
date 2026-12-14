import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { BookOpen, X, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import CourseCard from "../components/CourseCard";
import Filters from "../components/Filters";
import { fetchCourses } from "../services/courseService";
import "./browseCourses.css";

function BrowseCourses() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const searchQuery = (searchParams.get("search") || searchParams.get("q") || "").trim();
  const initialCategory = searchParams.get("category") || "";

  const [courses, setCourses] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    category: initialCategory,
    minPrice: "",
    maxPrice: "",
    sort: "",
  });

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

  const handleClearSearch = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("search");
    params.delete("q");
    setPage(0);
    const queryString = params.toString();
    navigate(`/browse${queryString ? `?${queryString}` : ""}`);
  };

  const handleClearFilters = () => {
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
      {/* PAGE HEADER */}
      <div className="ed-browse-header">
        <div className="ed-browse-header-content">
          <h1>Explore Courses</h1>
          <p>
            Discover high-quality courses taught by expert instructors and upgrade your skills.
          </p>

          {/* ACTIVE FILTER TAGS */}
          {hasActiveFilters && (
            <div className="ed-active-filters-row">
              <span className="ed-filter-label">Active Filters:</span>
              {searchQuery && (
                <span className="ed-tag-pill">
                  Search: "{searchQuery}"
                  <button onClick={handleClearSearch} aria-label="Remove search filter">
                    <X size={12} />
                  </button>
                </span>
              )}
              {filters.category && (
                <span className="ed-tag-pill">
                  Category: {filters.category}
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
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MAIN TWO-COLUMN CONTAINER */}
      <div className="ed-browse-container">
        {/* SIDEBAR FILTERS */}
        <aside className="ed-browse-sidebar">
          <Filters
            filters={filters}
            setFilters={(next) => {
              setPage(0);
              setFilters(next);
            }}
          />
        </aside>

        {/* COURSES LIST SECTION */}
        <main className="ed-browse-results">
          {/* RESULTS BAR */}
          <div className="ed-results-bar">
            <span className="ed-results-count">
              {loading
                ? "Searching catalog..."
                : totalCount === 0
                ? "0 courses found"
                : `Showing ${courses.length} of ${totalCount} courses${
                    searchQuery ? ` for "${searchQuery}"` : ""
                  }`}
            </span>
            <div className="ed-quick-sort">
              <label htmlFor="ed-sort-select">Sort:</label>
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

          {loading ? (
            <div className="ed-courses-grid-loading">
              <div className="ed-skeleton-card"></div>
              <div className="ed-skeleton-card"></div>
              <div className="ed-skeleton-card"></div>
              <div className="ed-skeleton-card"></div>
              <div className="ed-skeleton-card"></div>
              <div className="ed-skeleton-card"></div>
            </div>
          ) : courses.length === 0 ? (
            <div className="ed-no-courses-card">
              <BookOpen size={48} className="ed-empty-icon" />
              <h3>
                {searchQuery
                  ? `No courses found matching "${searchQuery}"`
                  : "No courses found"}
              </h3>
              <p>
                {searchQuery
                  ? "Try checking for spelling errors, using more general keywords (e.g. 'React', 'Python', 'AI'), or clearing price filters."
                  : "Try adjusting your price range or selecting another category to find available courses."}
              </p>
              <button className="ed-btn-primary" onClick={handleClearFilters}>
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="ed-courses-grid">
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
