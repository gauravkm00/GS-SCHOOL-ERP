import api from "./api";

const BASE_URL = "/school/student-documents";

/*
=========================================================
GET ALL STUDENT DOCUMENTS
=========================================================
*/

export const getStudentDocuments = async (params = {}) => {
  const response = await api.get(`${BASE_URL}/`, {
    params,
  });

  return response.data;
};


/*
=========================================================
GET SINGLE STUDENT DOCUMENT
=========================================================
*/

export const getStudentDocument = async (id) => {
  const response = await api.get(
    `${BASE_URL}/${id}/`
  );

  return response.data;
};


/*
=========================================================
CREATE / UPLOAD STUDENT DOCUMENT
=========================================================
*/

export const createStudentDocument = async (formData) => {
  const response = await api.post(
    `${BASE_URL}/`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};


/*
=========================================================
UPDATE STUDENT DOCUMENT
=========================================================
*/

export const updateStudentDocument = async (
  id,
  formData
) => {
  const response = await api.patch(
    `${BASE_URL}/${id}/`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};


/*
=========================================================
DELETE STUDENT DOCUMENT
=========================================================
*/

export const deleteStudentDocument = async (id) => {
  const response = await api.delete(
    `${BASE_URL}/${id}/`
  );

  return response.data;
};


/*
=========================================================
GET DOCUMENTS BY STUDENT
=========================================================
*/

export const getStudentDocumentsByStudent = async (
  studentId
) => {
  const response = await api.get(
    `${BASE_URL}/student/${studentId}/`
  );

  return response.data;
};


/*
=========================================================
VERIFY DOCUMENT
=========================================================
*/

export const verifyStudentDocument = async (
  id,
  remarks = ""
) => {
  const response = await api.patch(
    `${BASE_URL}/${id}/verify/`,
    {
      remarks,
    }
  );

  return response.data;
};


/*
=========================================================
REJECT DOCUMENT
=========================================================
*/

export const rejectStudentDocument = async (
  id,
  remarks = ""
) => {
  const response = await api.patch(
    `${BASE_URL}/${id}/reject/`,
    {
      remarks,
    }
  );

  return response.data;
};