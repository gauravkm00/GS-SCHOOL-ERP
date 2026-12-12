const API_URL = "http://127.0.0.1:8000/api";

/* =========================================================
   LOGIN
========================================================= */

export async function loginUser(username, password) {
  const response = await fetch(`${API_URL}/auth/login/`, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      username,
      password,
    }),
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok) {
    const errorMessage =
      data?.errors?.non_field_errors?.[0] ||
      data?.detail ||
      data?.message ||
      "Invalid username or password.";

    throw new Error(errorMessage);
  }

  /* =======================================================
     SAVE AUTH DATA
  ======================================================= */

  if (data?.access) {
    localStorage.setItem(
      "access_token",
      data.access
    );
  }

  if (data?.refresh) {
    localStorage.setItem(
      "refresh_token",
      data.refresh
    );
  }

  if (data?.user) {
    localStorage.setItem(
      "user",
      JSON.stringify(data.user)
    );
  }

  return data;
}


/* =========================================================
   LOGOUT
========================================================= */

export async function logoutUser() {
  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();

  try {
    if (accessToken && refreshToken) {
      await fetch(`${API_URL}/auth/logout/`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },

        body: JSON.stringify({
          refresh: refreshToken,
        }),
      });
    }
  } catch (error) {
    console.error("Logout API error:", error);
  } finally {
    clearAuthStorage();
  }
}


/* =========================================================
   CLEAR AUTH STORAGE
========================================================= */

export function clearAuthStorage() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");

  sessionStorage.removeItem("access_token");
  sessionStorage.removeItem("refresh_token");
  sessionStorage.removeItem("user");
}


/* =========================================================
   ACCESS TOKEN
========================================================= */

export function getAccessToken() {
  return localStorage.getItem("access_token");
}


/* =========================================================
   REFRESH TOKEN
========================================================= */

export function getRefreshToken() {
  return localStorage.getItem("refresh_token");
}


/* =========================================================
   CURRENT USER
========================================================= */

export function getCurrentUser() {
  const user = localStorage.getItem("user");

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch (error) {
    console.error(
      "Invalid user data in localStorage:",
      error
    );

    localStorage.removeItem("user");

    return null;
  }
}


/* =========================================================
   AUTH CHECK
========================================================= */

export function isAuthenticated() {
  return Boolean(getAccessToken());
}