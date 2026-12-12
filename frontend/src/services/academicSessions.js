import api from "./api";

const BASE_URL = "/school/academic-sessions";


/* =========================================================
   GET ALL ACADEMIC SESSIONS
========================================================= */

export const getAcademicSessions = async () => {
  const response = await api.get(`${BASE_URL}/`);
  return response.data;
};


/* =========================================================
   GET SINGLE ACADEMIC SESSION
========================================================= */

export const getAcademicSession = async (id) => {
  const response = await api.get(
    `${BASE_URL}/${id}/`
  );

  return response.data;
};


/* =========================================================
   CREATE ACADEMIC SESSION
========================================================= */

export const createAcademicSession = async (data) => {
  const response = await api.post(
    `${BASE_URL}/`,
    data
  );

  return response.data;
};


/* =========================================================
   UPDATE ACADEMIC SESSION
========================================================= */

export const updateAcademicSession = async (
  id,
  data
) => {
  const response = await api.put(
    `${BASE_URL}/${id}/`,
    data
  );

  return response.data;
};


/* =========================================================
   DELETE ACADEMIC SESSION
========================================================= */

export const deleteAcademicSession = async (id) => {
  const response = await api.delete(
    `${BASE_URL}/${id}/`
  );

  return response.data;
};


/* =========================================================
   SET ACTIVE ACADEMIC SESSION
========================================================= */

export const setActiveAcademicSession = async (id) => {
  const response = await api.patch(
    `${BASE_URL}/${id}/activate/`
  );

  return response.data;
};