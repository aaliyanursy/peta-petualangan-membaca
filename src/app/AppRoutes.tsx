import { useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { Station1Page } from "../features/station-1/Station1Page";
import { Station2Page } from "../features/station-2/Station2Page";
import { Station3Page } from "../features/station-3/Station3Page";
import { Station4Page } from "../features/station-4/Station4Page";
import { CertificatePage } from "../pages/CertificatePage";
import { CoverPage } from "../pages/CoverPage";
import { GuidePage } from "../pages/GuidePage";
import { MapPage } from "../pages/MapPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { NavigationStructurePage } from "../pages/NavigationStructurePage";
import { TableOfContentsPage } from "../pages/TableOfContentsPage";
import { RequireSession } from "./RequireSession";
import { ROUTES } from "./routes";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo?.({ top: 0 });
  }, [pathname]);
  return null;
}

const guarded = (element: ReactNode) => <RequireSession>{element}</RequireSession>;

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path={ROUTES.cover} element={<CoverPage />} />
        <Route path={ROUTES.developer} element={<Navigate to={ROUTES.profile} replace />} />
        <Route path={ROUTES.map} element={guarded(<MapPage />)} />
        <Route path={ROUTES.guide} element={<GuidePage />} />
        <Route path={ROUTES.contents} element={<TableOfContentsPage />} />
        <Route path={ROUTES.navigation} element={<NavigationStructurePage />} />
        <Route path={ROUTES.station("gerbang-huruf")} element={guarded(<Station1Page />)} />
        <Route path={ROUTES.station("hutan-suku-kata")} element={guarded(<Station2Page />)} />
        <Route path={ROUTES.station("kampung-cerita")} element={guarded(<Station3Page />)} />
        <Route path={ROUTES.station("puncak-tantangan")} element={guarded(<Station4Page />)} />
        <Route path={ROUTES.certificate} element={guarded(<CertificatePage />)} />
        {/* Rute lama dialihkan agar tautan yang tersimpan tidak rusak. */}
        <Route path="/kelompok" element={<Navigate to={ROUTES.cover} replace />} />
        <Route path="/apresiasi" element={<Navigate to={ROUTES.certificate} replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
