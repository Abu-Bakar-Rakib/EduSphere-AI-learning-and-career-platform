import api from "../api/api";

/* ----------------------------------
   COURSES
---------------------------------- */

/**
 * Fetch paginated & filtered courses (PUBLIC)
 * maps to: GET /api/courses/filter
 */
export const fetchCourses = async ({
  page = 0,
  size = 6,
  category = null,
  minPrice = null,
  maxPrice = null,
  sort = null,
  search = null,
}) => {
  try {
    const params = {
      page,
      size,
    };

    if (category && category !== "All") params.category = category;
    if (minPrice !== "" && minPrice !== null && minPrice !== undefined) params.minPrice = minPrice;
    if (maxPrice !== "" && maxPrice !== null && maxPrice !== undefined) params.maxPrice = maxPrice;
    if (sort) params.sort = sort;
    if (search && search.trim()) params.search = search.trim();

    const response = await api.get("/courses/filter", { params });
    return response.data; // CoursePageResponseDTO
  } catch (error) {
    console.error("Error fetching courses:", error);
    throw error;
  }
};

/**
 * Fetch course details with lectures + teacher
 * maps to: GET /api/courses/{courseId}
 */
export const getCourseDetails = async (courseId) => {
  try {
    const response = await api.get(`/courses/${courseId}`);
    return response;
  } catch (error) {
    console.error("Error fetching course details:", error);
    throw error;
  }
};

/* ----------------------------------
   CATEGORIES
---------------------------------- */

/**
 * Fetch distinct course categories
 * maps to: GET /api/courses/categories
 */
export const fetchCategories = async () => {
  try {
    const response = await api.get("/courses/categories");
    return response.data; // List<String>
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
};
