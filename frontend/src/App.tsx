import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import About from "@/pages/About";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";
import { useAuth } from "@/lib/auth";
import { Applications, JobDetail, Jobs, Notifications, Overview, ResumeDetail, Resumes, Settings, Status } from "@/pages/WorkspaceRecords";
import { Activity, Assistant, Discovery, Recommendations, TaskDetail } from "@/pages/WorkspaceTasks";

const AiTech = lazy(() => import("@/pages/AiTech"));
const LaunchAgent = lazy(() => import("@/pages/LaunchAgent"));

function Protected() {
  const { account } = useAuth();
  const location = useLocation();
  return account ? <Outlet /> : <Navigate to="/auth?mode=login" replace state={{ from: location.pathname + location.search }} />;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Suspense fallback={<p role="status" className="mx-auto max-w-6xl px-4 pb-16 pt-32 text-ink-600">Loading…</p>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/login" element={<Navigate to="/auth?mode=login" replace />} />
        <Route path="/register" element={<Navigate to="/auth" replace />} />
        <Route path="/ai-tech" element={<AiTech />} />
        <Route path="/launch-agent" element={<Navigate to="/launch" replace />} />
        <Route path="/about" element={<About />} />
        <Route element={<Protected />}>
          <Route path="/launch" element={<LaunchAgent />} />
          <Route path="/dashboard" element={<Dashboard />}>
            <Route index element={<Overview />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="jobs/discovery" element={<Discovery />} />
            <Route path="jobs/:id" element={<JobDetail />} />
            <Route path="recommendations" element={<Recommendations />} />
            <Route path="applications" element={<Applications />} />
            <Route path="resumes" element={<Resumes />} />
            <Route path="resumes/:id" element={<ResumeDetail />} />
            <Route path="assistant" element={<Assistant />} />
            <Route path="activity" element={<Activity />} />
            <Route path="activity/:id" element={<TaskDetail />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Settings />} />
            <Route path="status" element={<Status />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      <Footer />
    </>
  );
}
