import api from "./api";

const BASE_URL = "/school/alumni";

/**
 * Get all alumni
 *
 * Supported filters:
 * - search
 * - passing_session
 * - passing_class
 * - status
 * - city
 * - state
 */
export const getAlumni = async (params = {}) => {
  const response = await api.get(`${BASE_URL}/`, {
    params,
  });

  return response.data;
};


/**
 * Get single alumni
 */
export const getAlumnus = async (id) => {
  const response = await api.get(
    `${BASE_URL}/${id}/`
  );

  return response.data;
};


/**
 * Create alumni
 */
export const createAlumni = async (data) => {
  const response = await api.post(
    `${BASE_URL}/`,
    data
  );

  return response.data;
};


/**
 * Update alumni
 */
export const updateAlumni = async (id, data) => {
  const response = await api.patch(
    `${BASE_URL}/${id}/`,
    data
  );

  return response.data;
};


/**
 * Delete alumni
 */
export const deleteAlumni = async (id) => {
  const response = await api.delete(
    `${BASE_URL}/${id}/`
  );

  return response.data;
};


/**
 * Search alumni
 */
export const searchAlumni = async (search) => {
  const response = await api.get(
    `${BASE_URL}/`,
    {
      params: {
        search,
      },
    }
  );

  return response.data;
};


/**
 * Filter alumni by passing session
 */
export const getAlumniBySession = async (
  passingSession
) => {
  const response = await api.get(
    `${BASE_URL}/`,
    {
      params: {
        passing_session: passingSession,
      },
    }
  );

  return response.data;
};


/**
 * Filter alumni by passing class
 */
export const getAlumniByClass = async (
  passingClass
) => {
  const response = await api.get(
    `${BASE_URL}/`,
    {
      params: {
        passing_class: passingClass,
      },
    }
  );

  return response.data;
};


/**
 * Filter alumni by status
 */
export const getAlumniByStatus = async (
  status
) => {
  const response = await api.get(
    `${BASE_URL}/`,
    {
      params: {
        status,
      },
    }
  );

  return response.data;
};