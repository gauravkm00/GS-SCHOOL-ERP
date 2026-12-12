import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function DashboardLayout() {
  return (
    <div className="g-sidenav-show bg-gray-100">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="main-content position-relative max-height-vh-100 h-100 mt-1 border-radius-lg">

        {/* Navbar */}
        <Navbar />

        {/* Page Content */}
        <div className="container-fluid py-4">
          <Outlet />
        </div>

        {/* Footer */}
        <Footer />

      </main>

    </div>
  );
}

export default DashboardLayout;