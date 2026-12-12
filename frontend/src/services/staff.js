import api from "./api";


/* =========================================================
   GET ALL STAFF
========================================================= */

export const getStaff = async (params = {}) => {
  const response = await api.get("/school/staff/", {
    params,
  });

  return response.data;
};


/* =========================================================
   GET SINGLE STAFF
========================================================= */

export const getStaffMember = async (id) => {
  const response = await api.get(
    `/school/staff/${id}/`
  );

  return response.data;
};


/* =========================================================
   CREATE STAFF
========================================================= */

export const createStaff = async (data) => {
  const response = await api.post(
    "/school/staff/",
    data,
    data instanceof FormData
      ? {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      : {}
  );

  return response.data;
};


/* =========================================================
   UPDATE STAFF
========================================================= */

export const updateStaff = async (id, data) => {
  const response = await api.put(
    `/school/staff/${id}/`,
    data,
    data instanceof FormData
      ? {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      : {}
  );

  return response.data;
};


/* =========================================================
   DELETE STAFF
========================================================= */

export const deleteStaff = async (id) => {
  const response = await api.delete(
    `/school/staff/${id}/`
  );

  return response.data;
};