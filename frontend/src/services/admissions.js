import axios from "axios";

const API_URL =
  "http://127.0.0.1:8000/api/school/admissions";


/* =========================================================
   AUTH HEADER
========================================================= */

const getAuthConfig = () => {
  const token =
    localStorage.getItem("access_token") ||
    localStorage.getItem("access");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};


/* =========================================================
   ERROR HANDLER
========================================================= */

const handleError = (error) => {
  console.error("Admissions API Error:", error);

  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;

    if (status === 401) {
      throw new Error(
        "Authentication required. Please login again."
      );
    }

    if (status === 403) {
      throw new Error(
        "You do not have permission to access Admissions."
      );
    }

    if (status === 404) {
      throw new Error(
        "Admissions API endpoint was not found. Please check Django URLs."
      );
    }

    if (data?.detail) {
      throw new Error(data.detail);
    }

    if (data?.message) {
      throw new Error(data.message);
    }

    throw new Error(
      "Admissions API request failed."
    );
  }

  if (error.request) {
    throw new Error(
      "Cannot connect to Django server. Make sure the backend is running."
    );
  }

  throw new Error(
    error.message || "Something went wrong."
  );
};


/* =========================================================
   GET ALL ADMISSIONS
========================================================= */

export const getAdmissions = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/`,
      getAuthConfig()
    );

    /*
     * Backend response:
     * {
     *   success: true,
     *   count: 10,
     *   data: [...]
     * }
     */

    return response.data;
  } catch (error) {
    handleError(error);
  }
};


/* =========================================================
   GET SINGLE ADMISSION
========================================================= */

export const getAdmission = async (id) => {
  try {
    const response = await axios.get(
      `${API_URL}/${id}/`,
      getAuthConfig()
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};


/* =========================================================
   CREATE ADMISSION
========================================================= */

export const createAdmission = async (
  formData
) => {
  try {
    const response = await axios.post(
      `${API_URL}/`,
      formData,
      {
        ...getAuthConfig(),
        headers: {
          ...getAuthConfig().headers,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};


/* =========================================================
   UPDATE ADMISSION
========================================================= */

export const updateAdmission = async (
  id,
  formData
) => {
  try {
    const response = await axios.put(
      `${API_URL}/${id}/`,
      formData,
      {
        ...getAuthConfig(),
        headers: {
          ...getAuthConfig().headers,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};


/* =========================================================
   DELETE ADMISSION
========================================================= */

export const deleteAdmission = async (
  id
) => {
  try {
    const response = await axios.delete(
      `${API_URL}/${id}/`,
      getAuthConfig()
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};


/* =========================================================
   UPDATE STATUS
========================================================= */

export const updateAdmissionStatus = async (
  id,
  data
) => {
  try {
    const response = await axios.patch(
      `${API_URL}/${id}/status/`,
      data,
      {
        ...getAuthConfig(),
        headers: {
          ...getAuthConfig().headers,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};


/* =========================================================
   APPROVE ADMISSION
========================================================= */

export const approveAdmission = async (
  id
) => {
  try {
    const response = await axios.post(
      `${API_URL}/${id}/approve/`,
      {},
      {
        ...getAuthConfig(),
        headers: {
          ...getAuthConfig().headers,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    handleError(error);
  }
};