const API_URL = "http://127.0.0.1:8000/api/school/houses";


// ===============================
// AUTH HEADERS
// ===============================
function getAuthHeaders() {
  const token = localStorage.getItem("access");

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}


// ===============================
// PARSE API RESPONSE
// ===============================
async function parseResponse(response) {
  const rawText = await response.text();

  let data = null;

  // --------------------------------
  // Try JSON response
  // --------------------------------
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch (error) {
      console.error(
        `API returned non-JSON response: ${response.status} ${response.statusText}`
      );

      console.error("Server response:", rawText);

      // Django debug page / HTML response
      if (rawText.includes("<!DOCTYPE html>") || rawText.includes("<html")) {
        throw new Error(
          `Server error (${response.status}). Check Django terminal for the actual error.`
        );
      }

      throw new Error(
        `Server returned a non-JSON response (${response.status} ${response.statusText}).`
      );
    }
  }


  // ===============================
  // HTTP ERROR
  // ===============================
  if (!response.ok) {

    // 401
    if (response.status === 401) {
      throw new Error(
        "Your session has expired. Please login again."
      );
    }


    // 403
    if (response.status === 403) {
      throw new Error(
        "You do not have permission to perform this action."
      );
    }


    // 404
    if (response.status === 404) {
      throw new Error(
        "Houses API endpoint was not found."
      );
    }


    // 500
    if (response.status === 500) {
      console.error("Django API 500 response:", data);

      throw new Error(
        data?.message ||
        data?.detail ||
        "Internal Server Error. Check Django terminal."
      );
    }


    // Validation errors
    const firstError =
      data?.errors
        ? Object.values(data.errors)
            .flat()
            .find(Boolean)
        : null;


    throw new Error(
      firstError ||
      data?.message ||
      data?.detail ||
      `Request failed with status ${response.status}.`
    );
  }


  // ===============================
  // SUCCESS
  // ===============================
  return data;
}


// ===============================
// GET HOUSES
// ===============================
export async function getHouses() {
  const response = await fetch(`${API_URL}/`, {
    method: "GET",

    headers: {
      ...getAuthHeaders(),
      Accept: "application/json",
    },
  });

  return parseResponse(response);
}


// ===============================
// CREATE HOUSE
// ===============================
export async function createHouse(payload) {
  const response = await fetch(`${API_URL}/`, {
    method: "POST",

    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },

    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}


// ===============================
// UPDATE HOUSE
// ===============================
export async function updateHouse(id, payload) {
  const response = await fetch(`${API_URL}/${id}/`, {
    method: "PUT",

    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },

    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}


// ===============================
// DELETE HOUSE
// ===============================
export async function deleteHouse(id) {
  const response = await fetch(`${API_URL}/${id}/`, {
    method: "DELETE",

    headers: {
      ...getAuthHeaders(),
      Accept: "application/json",
    },
  });

  return parseResponse(response);
}


// ===============================
// UPDATE HOUSE STATUS
// ===============================
export async function updateHouseStatus(id, status) {
  const response = await fetch(`${API_URL}/${id}/status/`, {
    method: "PATCH",

    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },

    body: JSON.stringify({
      status,
    }),
  });

  return parseResponse(response);
}

