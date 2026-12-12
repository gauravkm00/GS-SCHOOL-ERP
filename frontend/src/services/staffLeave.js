import api from "./api";


// =========================================================
// GET ALL STAFF LEAVES
// =========================================================

export const getStaffLeaves = async (params = {}) => {
  const response = await api.get(
    "/school/staff-leaves/",
    {
      params,
    }
  );

  return response.data;
};


// =========================================================
// GET SINGLE STAFF LEAVE
// =========================================================

export const getStaffLeave = async (id) => {
  const response = await api.get(
    `/school/staff-leaves/${id}/`
  );

  return response.data;
};


// =========================================================
// CREATE STAFF LEAVE
// =========================================================

export const createStaffLeave = async (data) => {
  const response = await api.post(
    "/school/staff-leaves/",
    data
  );

  return response.data;
};


// =========================================================
// UPDATE STAFF LEAVE
// =========================================================

export const updateStaffLeave = async (id, data) => {
  const response = await api.put(
    `/school/staff-leaves/${id}/`,
    data
  );

  return response.data;
};


// =========================================================
// PARTIAL UPDATE STAFF LEAVE
// =========================================================

export const patchStaffLeave = async (id, data) => {
  const response = await api.patch(
    `/school/staff-leaves/${id}/`,
    data
  );

  return response.data;
};


// =========================================================
// DELETE STAFF LEAVE
// =========================================================

export const deleteStaffLeave = async (id) => {
  const response = await api.delete(
    `/school/staff-leaves/${id}/`
  );

  return response.data;
};