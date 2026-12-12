import api from "./api";

const BASE_URL = "/school/parents";
const RELATION_URL = "/school/parent-students";


export const getParents = async (params = {}) => {
  const response = await api.get(`${BASE_URL}/`, {
    params,
  });

  return response.data;
};


export const getParent = async (id) => {
  const response = await api.get(
    `${BASE_URL}/${id}/`
  );

  return response.data;
};


export const createParent = async (data) => {
  const response = await api.post(
    `${BASE_URL}/`,
    data
  );

  return response.data;
};


export const updateParent = async (id, data) => {
  const response = await api.patch(
    `${BASE_URL}/${id}/`,
    data
  );

  return response.data;
};


export const deleteParent = async (id) => {
  const response = await api.delete(
    `${BASE_URL}/${id}/`
  );

  return response.data;
};


export const getParentStudents = async (parentId) => {
  const response = await api.get(
    `${RELATION_URL}/`,
    {
      params: {
        parent: parentId,
      },
    }
  );

  return response.data;
};


export const createParentStudent = async (data) => {
  const response = await api.post(
    `${RELATION_URL}/`,
    data
  );

  return response.data;
};


export const updateParentStudent = async (
  id,
  data
) => {
  const response = await api.patch(
    `${RELATION_URL}/${id}/`,
    data
  );

  return response.data;
};


export const deleteParentStudent = async (id) => {
  const response = await api.delete(
    `${RELATION_URL}/${id}/`
  );

  return response.data;
};