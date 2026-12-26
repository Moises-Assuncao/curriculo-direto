import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/data/auth";
import Home from "@/pages/Home";

const Login = lazy(() => import("@/pages/Login"));
const Resumes = lazy(() => import("@/pages/Resumes"));
const Gallery = lazy(() => import("@/pages/Gallery"));
const Editor = lazy(() => import("@/pages/Editor"));

function Loading() {
  return <div className="grid min-h-[50dvh] place-items-center" role="status" aria-label="Carregando"><div className="skeleton h-8 w-40" /></div>;
}

function RequireAuth() {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return <AppShell><Suspense fallback={<Loading />}><Outlet /></Suspense></AppShell>;
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route path="/curriculos" element={<Resumes />} />
          <Route path="/curriculos/novo" element={<Gallery />} />
          <Route path="/editor" element={<Editor />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
