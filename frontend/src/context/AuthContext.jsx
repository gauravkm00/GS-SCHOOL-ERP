import {
  createContext,
  useContext,
  useState,
} from "react";

import {
  loginUser,
  logoutUser,
  getCurrentUser,
  isAuthenticated,
} from "../services/auth";


const AuthContext = createContext(null);


export function AuthProvider({ children }) {

  const [user, setUser] = useState(
    getCurrentUser()
  );

  const [loading, setLoading] =
    useState(false);


  /* =========================================================
     LOGIN
  ========================================================= */

  const login = async (
    username,
    password
  ) => {

    setLoading(true);

    try {

      const data =
        await loginUser(
          username,
          password
        );

      setUser(data.user);

      return data;

    } finally {

      setLoading(false);

    }
  };


  /* =========================================================
     LOGOUT
  ========================================================= */

  const logout = async () => {

    setLoading(true);

    try {

      await logoutUser();

    } finally {

      setUser(null);
      setLoading(false);

    }
  };


  /* =========================================================
     AUTH STATUS
  ========================================================= */

  const authenticated =
    Boolean(user) &&
    isAuthenticated();


  return (
    <AuthContext.Provider
      value={{
        user,
        loading,

        isAuthenticated:
          authenticated,

        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


export function useAuth() {
  return useContext(AuthContext);
}