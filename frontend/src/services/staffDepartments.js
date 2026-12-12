import api from "./api";


// =========================================================
// GET ALL DEPARTMENTS
// =========================================================

export const getStaffDepartments = async (params = {}) => {
  const response = await api.get(
    "/school/staff-departments/",
    {
      params,
    }
  );

  return response.data;
};


// =========================================================
// GET SINGLE DEPARTMENT
// =========================================================

export const getStaffDepartment = async (id) => {
  const response = await api.get(
    `/school/staff-departments/${id}/`
  );

  return response.data;
};


// =========================================================
// CREATE DEPARTMENT
// =========================================================

export const createStaffDepartment = async (data) => {
  const response = await api.post(
    "/school/staff-departments/",
    data
  );

  return response.data;
};


// =========================================================
// UPDATE DEPARTMENT
// =========================================================

export const updateStaffDepartment = async (id, data) => {
  const response = await api.put(
    `/school/staff-departments/${id}/`,
    data
  );

  return response.data;
};


// =========================================================
// DELETE DEPARTMENT
// =========================================================

export const deleteStaffDepartment = async (id) => {
  const response = await api.delete(
    `/school/staff-departments/${id}/`
  );

  return response.data;
};