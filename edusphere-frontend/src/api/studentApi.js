import api from "./api";

export const getStudentProfile = () =>
  api.get("/student/profile/me");

export const getCompletedCourses = () =>
  api.get("/student/course/completed");

export const getMyEnrollments = () =>
  api.get("/student/enrollments");

export const unenrollCourse = (courseId) =>
  api.delete(`/student/enrollments/${courseId}`);
