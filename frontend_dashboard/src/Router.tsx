import { BrowserRouter, Routes, Route, Link, Outlet } from "react-router-dom";
import App from "./App";
import JobDetailPage from "./JobDetailPage";
import "./common.css";

function SharedLayout() {
  return (
    <>
      <header className="site-header">
        <Link className="home-link" to="/">
          RescaleJobsDashboard
        </Link>
      </header>
      <Outlet />
    </>
  );
}

/**
 * Function component that sets up the routing for the application, including the main job list and job detail pages.
 * @returns A JSX element representing the router configuration for the application.
 */
export default function Root() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SharedLayout />}>
          <Route path="/" element={<App />} />
          <Route path="/jobs/:jobId" element={<JobDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}