import { useState } from "react";
import {
  Navigate,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../../../context/AuthContext";

import curvedImage from "../../../assets/img/curved-images/curved6.jpg";


function Login() {

  const {
    login,
    loading,
    isAuthenticated,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();


  // =========================================================
  // STATE
  // =========================================================

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [rememberMe, setRememberMe] = useState(true);

  const [error, setError] = useState("");


  // =========================================================
  // ALREADY LOGGED IN
  // =========================================================

  if (isAuthenticated) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }


  // =========================================================
  // LOGIN
  // =========================================================

  const handleSubmit = async (event) => {

    event.preventDefault();

    setError("");


    // Validation
    if (!username.trim()) {
      setError("Please enter your username.");
      return;
    }


    if (!password) {
      setError("Please enter your password.");
      return;
    }


    try {

      await login(
        username.trim(),
        password
      );


      // Go back to requested page
      const destination =
        location.state?.from?.pathname ||
        "/dashboard";


      navigate(
        destination,
        {
          replace: true,
        }
      );

    } catch (err) {

      setError(
        err?.message ||
        "Invalid username or password."
      );
    }
  };


  return (
    <main className="main-content mt-0">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <div className="container position-sticky z-index-sticky top-0">

        <div className="row">

          <div className="col-12">

            <nav className="navbar navbar-expand-lg blur blur-rounded top-0 z-index-3 shadow position-absolute my-3 py-2 start-0 end-0 mx-4">

              <div className="container-fluid">


                {/* BRAND */}

                <Link
                  to="/login"
                  className="navbar-brand font-weight-bolder ms-lg-0 ms-3"
                >

                  <i className="bi bi-mortarboard-fill text-info me-2" />

                  GS School ERP

                </Link>


                {/* MOBILE TOGGLE */}

                <button
                  className="navbar-toggler shadow-none ms-2"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#loginNavigation"
                  aria-controls="loginNavigation"
                  aria-expanded="false"
                  aria-label="Toggle navigation"
                >

                  <span className="navbar-toggler-icon mt-2">

                    <span className="navbar-toggler-bar bar1" />

                    <span className="navbar-toggler-bar bar2" />

                    <span className="navbar-toggler-bar bar3" />

                  </span>

                </button>


                {/* NAVIGATION */}

                <div
                  className="collapse navbar-collapse"
                  id="loginNavigation"
                >

                  <ul className="navbar-nav mx-auto">


                    {/* DASHBOARD */}

                    <li className="nav-item">

                      <Link
                        to="/dashboard"
                        className="nav-link d-flex align-items-center me-2"
                      >

                        <i className="fa fa-chart-pie opacity-6 text-dark me-1" />

                        Dashboard

                      </Link>

                    </li>


                    {/* SCHOOL PROFILE */}

                    <li className="nav-item">

                      <Link
                        to="/school/profile"
                        className="nav-link d-flex align-items-center me-2"
                      >

                        <i className="fa fa-school opacity-6 text-dark me-1" />

                        School Profile

                      </Link>

                    </li>


                    {/* LOGIN */}

                    <li className="nav-item">

                      <Link
                        to="/login"
                        className="nav-link d-flex align-items-center me-2 active"
                      >

                        <i className="fas fa-key opacity-6 text-dark me-1" />

                        Sign In

                      </Link>

                    </li>

                  </ul>


                  {/* RIGHT BUTTON */}

                  <ul className="navbar-nav d-lg-block d-none">

                    <li className="nav-item">

                      <Link
                        to="/login"
                        className="btn btn-sm btn-round mb-0 me-1 bg-gradient-info"
                      >

                        <i className="bi bi-box-arrow-in-right me-1" />

                        Sign In

                      </Link>

                    </li>

                  </ul>

                </div>

              </div>

            </nav>

          </div>

        </div>

      </div>


      {/* =====================================================
          LOGIN SECTION
      ===================================================== */}

      <section>

        <div className="page-header min-vh-75">

          <div className="container">

            <div className="row">


              {/* =================================================
                  LOGIN FORM
              ================================================= */}

              <div className="col-xl-4 col-lg-5 col-md-6 d-flex flex-column mx-auto">

                <div className="card card-plain mt-8">


                  {/* HEADER */}

                  <div className="card-header pb-0 text-left bg-transparent">

                    <h3 className="font-weight-bolder text-info text-gradient">

                      Welcome back

                    </h3>

                    <p className="mb-0">

                      Enter your username and password to sign in

                    </p>

                  </div>


                  {/* BODY */}

                  <div className="card-body">


                    {/* ERROR */}

                    {error && (

                      <div
                        className="alert alert-danger text-sm py-3"
                        role="alert"
                      >

                        <i className="bi bi-exclamation-circle me-2" />

                        {error}

                      </div>

                    )}


                    <form
                      role="form"
                      onSubmit={handleSubmit}
                    >


                      {/* USERNAME */}

                      <label>
                        Username
                      </label>

                      <div className="mb-3">

                        <input
                          type="text"
                          className="form-control"
                          placeholder="Username"
                          aria-label="Username"
                          value={username}
                          onChange={(event) =>
                            setUsername(event.target.value)
                          }
                          autoComplete="username"
                          disabled={loading}
                        />

                      </div>


                      {/* PASSWORD */}

                      <label>
                        Password
                      </label>

                      <div className="mb-3 position-relative">

                        <input
                          type={
                            showPassword
                              ? "text"
                              : "password"
                          }
                          className="form-control"
                          placeholder="Password"
                          aria-label="Password"
                          value={password}
                          onChange={(event) =>
                            setPassword(event.target.value)
                          }
                          autoComplete="current-password"
                          disabled={loading}
                        />


                        {/* SHOW PASSWORD */}

                        <button
                          type="button"
                          className="btn position-absolute end-0 top-0 mt-1 me-1 px-2 py-1 shadow-none"
                          onClick={() =>
                            setShowPassword(
                              !showPassword
                            )
                          }
                          disabled={loading}
                          aria-label={
                            showPassword
                              ? "Hide password"
                              : "Show password"
                          }
                        >

                          <i
                            className={
                              showPassword
                                ? "bi bi-eye-slash"
                                : "bi bi-eye"
                            }
                          />

                        </button>

                      </div>


                      {/* REMEMBER ME */}

                      <div className="form-check form-switch">

                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="rememberMe"
                          checked={rememberMe}
                          onChange={(event) =>
                            setRememberMe(
                              event.target.checked
                            )
                          }
                          disabled={loading}
                        />

                        <label
                          className="form-check-label"
                          htmlFor="rememberMe"
                        >
                          Remember me
                        </label>

                      </div>


                      {/* LOGIN BUTTON */}

                      <div className="text-center">

                        <button
                          type="submit"
                          className="btn bg-gradient-info w-100 mt-4 mb-0"
                          disabled={loading}
                        >

                          {loading ? (

                            <>
                              <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                                aria-hidden="true"
                              />

                              Signing in...
                            </>

                          ) : (

                            <>
                              <i className="bi bi-box-arrow-in-right me-2" />

                              Sign in
                            </>

                          )}

                        </button>

                      </div>

                    </form>

                  </div>


                  {/* FOOTER */}

                  <div className="card-footer text-center pt-0 px-lg-2 px-1">

                    <p className="mb-4 text-sm mx-auto">

                      Don't have an account?

                      <span className="text-info text-gradient font-weight-bold ms-1">
                        Contact your school administrator
                      </span>

                    </p>

                  </div>

                </div>

              </div>


              {/* =================================================
                  RIGHT IMAGE
              ================================================= */}

              <div className="col-md-6">

                <div className="oblique position-absolute top-0 h-100 d-md-block d-none me-n8">

                  <div
                    className="oblique-image bg-cover position-absolute fixed-top ms-auto h-100 z-index-0 ms-n6"
                    style={{
                      backgroundImage: `url(${curvedImage})`,
                    }}
                  />

                </div>

              </div>


            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="footer py-5">

        <div className="container">

          <div className="row">


            {/* LINKS */}

            <div className="col-lg-8 mb-4 mx-auto text-center">

              <Link
                to="/dashboard"
                className="text-secondary me-xl-5 me-3 mb-sm-0 mb-2"
              >
                Dashboard
              </Link>

              <Link
                to="/school/profile"
                className="text-secondary me-xl-5 me-3 mb-sm-0 mb-2"
              >
                School Profile
              </Link>

              <Link
                to="/support"
                className="text-secondary me-xl-5 me-3 mb-sm-0 mb-2"
              >
                Support
              </Link>

              <a
                href="https://gstechsolutions.co.in"
                target="_blank"
                rel="noreferrer"
                className="text-secondary me-xl-5 me-3 mb-sm-0 mb-2"
              >
                GS Tech Solutions
              </a>

            </div>


            {/* SOCIAL ICONS */}

            <div className="col-lg-8 mx-auto text-center mb-4 mt-2">


              <a
                href="https://github.com/gauravkm00"
                target="_blank"
                rel="noreferrer"
                className="text-secondary me-xl-4 me-4"
                aria-label="GitHub"
              >

                <span className="text-lg fab fa-github" />

              </a>


              <a
                href="#!"
                className="text-secondary me-xl-4 me-4"
                aria-label="LinkedIn"
              >

                <span className="text-lg fab fa-linkedin" />

              </a>


              <a
                href="#!"
                className="text-secondary me-xl-4 me-4"
                aria-label="Instagram"
              >

                <span className="text-lg fab fa-instagram" />

              </a>


            </div>

          </div>


          {/* COPYRIGHT */}

          <div className="row">

            <div className="col-8 mx-auto text-center mt-1">

              <p className="mb-0 text-secondary">

                © {new Date().getFullYear()}{" "}

                <strong>
                  GS Tech Solutions
                </strong>

                . All Rights Reserved.

              </p>

            </div>

          </div>

        </div>

      </footer>

    </main>
  );
}


export default Login;

