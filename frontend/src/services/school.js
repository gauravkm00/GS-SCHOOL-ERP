const API_URL = "http://127.0.0.1:8000/api";

function getAuthHeaders() {
  const token = localStorage.getItem("access");

  return {
    Authorization: `Bearer ${token}`,
  };
}

async function parseResponse(response) {
  let data = null;

  try {
    data = await response.json();
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        "Your session has expired. Please login again."
      );
    }

    const firstError = data?.errors
      ? Object.values(data.errors).flat()?.[0]
      : null;

    throw new Error(
      firstError ||
        data?.message ||
        "Something went wrong."
    );
  }

  return data;
}

export async function getSchoolProfile() {
  const response = await fetch(
    `${API_URL}/school/profile/`,
    {
      method: "GET",
      headers: {
        ...getAuthHeaders(),
      },
    }
  );

  return parseResponse(response);
}

export async function createSchoolProfile(formData) {
  const response = await fetch(
    `${API_URL}/school/profile/`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
      },
      body: formData,
    }
  );

  return parseResponse(response);
}

export async function updateSchoolProfile(formData) {
  const response = await fetch(
    `${API_URL}/school/profile/`,
    {
      method: "PUT",
      headers: {
        ...getAuthHeaders(),
      },
      body: formData,
    }
  );

  return parseResponse(response);
}

