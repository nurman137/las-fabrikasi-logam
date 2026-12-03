import { lazy, Suspense } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";

const Smaw = lazy(() => import("./modules/smaw/SmawModule.jsx"));
const Simbol = lazy(() => import("./modules/simbol/SimbolModule.jsx"));
const Sambungan = lazy(() => import("./modules/sambungan/SambunganModule.jsx"));
const Inspeksi = lazy(() => import("./modules/inspeksi/InspeksiModule.jsx"));
const Fcaw = lazy(() => import("./modules/mig/FcawModule.jsx"));
const Gmaw = lazy(() => import("./modules/mig/GmawModule.jsx"));
const Gtaw = lazy(() => import("./modules/gtaw/GtawModule.jsx"));
const K3 = lazy(() => import("./modules/k3/K3Module.jsx"));
const Potong = lazy(() => import("./modules/potong/PotongModule.jsx"));
const Modules = lazy(() => import("./pages/Modules.jsx"));
const Standards = lazy(() => import("./pages/Standards.jsx"));
const Lab = lazy(() => import("./pages/Lab.jsx"));

function Page({ children }) {
  return (
    <Suspense fallback={<div className="wrap" style={{ padding: 60 }}>Memuat…</div>}>
      {children}
    </Suspense>
  );
}

// HashRouter: aman di hosting statis apa pun (tanpa pengaturan rewrite server)
export default function App() {
  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/lab" element={<Page><Lab /></Page>} />
        <Route
          path="*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/modul/smaw" element={<Page><Smaw /></Page>} />
                <Route path="/modul/simbol" element={<Page><Simbol /></Page>} />
                <Route path="/modul/sambungan" element={<Page><Sambungan /></Page>} />
                <Route path="/modul/inspeksi" element={<Page><Inspeksi /></Page>} />
                <Route path="/modul/fcaw" element={<Page><Fcaw /></Page>} />
                <Route path="/modul/gmaw" element={<Page><Gmaw /></Page>} />
                <Route path="/modul/gtaw" element={<Page><Gtaw /></Page>} />
                <Route path="/modul/k3" element={<Page><K3 /></Page>} />
                <Route path="/modul/potong" element={<Page><Potong /></Page>} />
                <Route path="/modul" element={<Page><Modules /></Page>} />
                <Route path="/standar" element={<Page><Standards /></Page>} />
                <Route path="*" element={<Home />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </HashRouter>
  );
}
