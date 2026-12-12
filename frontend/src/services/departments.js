const API_URL =
  "http://127.0.0.1:8000/api/school/departments";


function getAuthHeaders() {
  const token =
    localStorage.getItem("access");

  return {
    Authorization: `Bearer ${token}`,
  };
}


async function parseResponse(response) {
  const rawText =
    await response.text();

  let data = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch (error) {
      console.error(
        "Non-JSON response received:",
        rawText
      );

      throw new Error(
        `Server returned a non-JSON response (${response.status} ${response.statusText}).`
      );
    }
  }

  if (!response.ok) {
    console.error(
      "Department API Error:",
      response.status,
      data
    );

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
        "Departments API endpoint was not found."
      );
    }

    const firstError =
      data?.errors
        ? Object.values(data.errors)
            .flat()
            ?.[0]
        : null;

    throw new Error(
      firstError ||
        data?.message ||
        `Request failed with status ${response.status}.`
    );
  }

  return data;
}


/* GET ALL DEPARTMENTS */
export async function getDepartments() {
  const response =
    await fetch(
      `${API_URL}/`,
      {
        method: "GET",
        headers: {
          ...getAuthHeaders(),
          Accept:
            "application/json",
        },
      }
    );

  return parseResponse(
    response
  );
}


/* CREATE DEPARTMENT */
export async function createDepartment(
  payload
) {
  const response =
    await fetch(
      `${API_URL}/`,
      {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type":
            "application/json",
          Accept:
            "application/json",
        },
        body:
          JSON.stringify(
            payload
          ),
      }
    );

  return parseResponse(
    response
  );
}


/* UPDATE DEPARTMENT */
export async function updateDepartment(
  id,
  payload
) {
  const response =
    await fetch(
      `${API_URL}/${id}/`,
      {
        method: "PUT",
        headers: {
          ...getAuthHeaders(),
          "Content-Type":
            "application/json",
          Accept:
            "application/json",
        },
        body:
          JSON.stringify(
            payload
          ),
      }
    );

  return parseResponse(
    response
  );
}


/* DELETE DEPARTMENT */
export async function deleteDepartment(
  id
) {
  const response =
    await fetch(
      `${API_URL}/${id}/`,
      {
        method: "DELETE",
        headers: {
          ...getAuthHeaders(),
          Accept:
            "application/json",
        },
      }
    );

  return parseResponse(
    response
  );
}


/* UPDATE STATUS */
export async function updateDepartmentStatus(
  id,
  status
) {
  const response =
    await fetch(
      `${API_URL}/${id}/status/`,
      {
        method: "PATCH",
        headers: {
          ...getAuthHeaders(),
          "Content-Type":
            "application/json",
          Accept:
            "application/json",
        },
        body:
          JSON.stringify({
            status,
          }),
      }
    );

  return parseResponse(
    response
  );
}

