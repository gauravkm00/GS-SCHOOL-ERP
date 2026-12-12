const API_URL =
  "http://127.0.0.1:8000/api/school/students";

function getAuthHeaders() {
  const token =
    localStorage.getItem("access_token") ||
    localStorage.getItem("access");

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}

async function parseResponse(response) {
  const rawText = await response.text();

  let data = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      throw new Error(
        `Server returned a non-JSON response (${response.status} ${response.statusText}).`
      );
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        "Your session has expired. Please login again."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "You do not have permission to perform this action."
      );
    }

    if (response.status === 404) {
      throw new Error(
        "Students API endpoint was not found."
      );
    }

    const firstError = data?.errors
      ? Object.values(data.errors)
          .flat()
          .find(Boolean)
      : null;

    throw new Error(
      firstError ||
        data?.message ||
        `Request failed with status ${response.status}.`
    );
  }

  return data;
}

/*
 * Convert normal object payload into FormData.
 *
 * This allows us to send:
 * - normal student fields
 * - house
 * - photo
 *
 * without manually setting Content-Type.
 */
function createFormData(payload) {
  const formData = new FormData();

  Object.entries(payload || {}).forEach(
    ([key, value]) => {
      // Do not send automatically generated fields.
      if (
        key === "admission_number" ||
        key === "student_id"
      ) {
        return;
      }

      // Ignore undefined/null values.
      if (
        value === undefined ||
        value === null
      ) {
        return;
      }

      // File upload.
      if (value instanceof File) {
        formData.append(key, value);
        return;
      }

      // Empty strings are allowed for optional fields.
      formData.append(key, value);
    }
  );

  return formData;
}

export async function getStudents() {
  const response = await fetch(`${API_URL}/`, {
    method: "GET",
    headers: {
      ...getAuthHeaders(),
      Accept: "application/json",
    },
  });

  return parseResponse(response);
}

export async function createStudent(payload) {
  const formData = createFormData(payload);

  const response = await fetch(`${API_URL}/`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      Accept: "application/json",
    },
    body: formData,
  });

  return parseResponse(response);
}

export async function updateStudent(id, payload) {
  const formData = createFormData(payload);

  const response = await fetch(
    `${API_URL}/${id}/`,
    {
      method: "PUT",
      headers: {
        ...getAuthHeaders(),
        Accept: "application/json",
      },
      body: formData,
    }
  );

  return parseResponse(response);
}

export async function deleteStudent(id) {
  const response = await fetch(
    `${API_URL}/${id}/`,
    {
      method: "DELETE",
      headers: {
        ...getAuthHeaders(),
        Accept: "application/json",
      },
    }
  );

  return parseResponse(response);
}

export async function updateStudentStatus(
  id,
  status
) {
  const response = await fetch(
    `${API_URL}/${id}/status/`,
    {
      method: "PATCH",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        status,
      }),
    }
  );

  return parseResponse(response);
}