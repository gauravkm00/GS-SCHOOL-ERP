import axios from "axios";

/*
 * Academics API service
 * Change VITE_API_BASE_URL in .env to match your backend.
 * Example: VITE_API_BASE_URL=http://127.0.0.1:8000
 */
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { Accept: "application/json" },
});

// If your project already has an authenticated axios instance,
// replace this axios instance with that existing instance.

const ENDPOINTS = {
  classes: "/api/academics/classes/",
  sections: "/api/academics/sections/",
  subjects: "/api/academics/subjects/",
  classSubjects: "/api/academics/class-subjects/",
  timetables: "/api/academics/timetables/",
  teachers: "/api/faculty/",
};

export const getEndpoint = (resource) => ENDPOINTS[resource];

const unwrapList = (response) => {
  const data = response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

export async function getAcademicItems(resource, params = {}) {
  const response = await api.get(ENDPOINTS[resource], { params });
  return unwrapList(response);
}

export async function createAcademicItem(resource, payload) {
  const response = await api.post(ENDPOINTS[resource], payload);
  return response.data;
}

export async function updateAcademicItem(resource, id, payload) {
  const response = await api.patch(`${ENDPOINTS[resource]}${id}/`, payload);
  return response.data;
}

export async function deleteAcademicItem(resource, id) {
  const response = await api.delete(`${ENDPOINTS[resource]}${id}/`);
  return response.data;
}

export function getApiError(error, fallback = "Something went wrong.") {
  const data = error?.response?.data;
  if (data?.detail) return data.detail;
  if (data?.message) return data.message;

  if (data && typeof data === "object") {
    const first = Object.values(data).flat().find(Boolean);
    if (first) return String(first);
  }

  return error?.message || fallback;
}

export default api;
