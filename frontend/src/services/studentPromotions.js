import api from "./api";

const BASE_URL = "/school/student-promotions";

/* =========================================================
   GET ALL PROMOTION HISTORY
========================================================= */

export const getPromotions = async () => {
  const response = await api.get(`${BASE_URL}/`);
  return response.data;
};

/* =========================================================
   GET ELIGIBLE STUDENTS
========================================================= */

export const getPromotionStudents = async (params = {}) => {
  const response = await api.get(`${BASE_URL}/students/`, {
    params,
  });

  return response.data;
};

/* =========================================================
   PROMOTE SINGLE STUDENT
========================================================= */

export const promoteStudent = async (data) => {
  const response = await api.post(`${BASE_URL}/`, data);
  return response.data;
};

/* =========================================================
   BULK PROMOTION
========================================================= */

export const promoteStudents = async (data) => {
  const response = await api.post(`${BASE_URL}/promote/`, data);
  return response.data;
};

/* =========================================================
   GET STUDENT PROMOTION HISTORY
========================================================= */

export const getStudentPromotionHistory = async (studentId) => {
  const response = await api.get(
    `${BASE_URL}/history/${studentId}/`
  );

  return response.data;
};

/* =========================================================
   GET SINGLE PROMOTION
========================================================= */

export const getPromotion = async (id) => {
  const response = await api.get(`${BASE_URL}/${id}/`);
  return response.data;
};