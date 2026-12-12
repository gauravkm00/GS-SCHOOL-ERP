import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer pt-4 pb-3">
      <div className="container-fluid">
        <div className="row align-items-center justify-content-lg-between">

          {/* Copyright */}
          <div className="col-lg-6 mb-lg-0 mb-3">
            <div className="copyright text-center text-sm text-muted text-lg-start">
              © {new Date().getFullYear()}{" "}
              <strong className="text-dark">GS Tech Solutions</strong>.
              All Rights Reserved.
            </div>
          </div>

          {/* Footer Links */}
          <div className="col-lg-6">
            <ul className="nav nav-footer justify-content-center justify-content-lg-end">

              <li className="nav-item">
                <Link
                  to="/"
                  className="nav-link text-muted"
                >
                  GS Tech Solutions
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/about"
                  className="nav-link text-muted"
                >
                  About Us
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/support"
                  className="nav-link text-muted"
                >
                  Support
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  to="/privacy"
                  className="nav-link text-muted"
                >
                  Privacy
                </Link>
              </li>

            </ul>
          </div>

        </div>
      </div>
    </footer>
  );
}

export default Footer;