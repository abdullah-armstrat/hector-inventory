import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Page from "./components/Page";
import { useAuthStore } from "./store/authStore";

// Pages
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import InventoryPage from "./pages/InventoryPage";
import LocationDetail from "./pages/LocationDetail";
import LocationForm from "./pages/LocationForm";
import LocationList from "./pages/LocationList";
import ProductList from "./pages/ProductList";
import ProductUpload from "./pages/ProductUpload";
import ScanPage from "./pages/ScanPage";
import WarehouseForm from "./pages/WarehouseForm";
import WarehouseList from "./pages/WarehouseList";
import ZoneDetail from "./pages/ZoneDetail";
import ZoneForm from "./pages/ZoneForm";
import ZoneList from "./pages/ZoneList";

function RequireAuth({ children }: { children: JSX.Element }) {
  const { token, hydrate } = useAuthStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const hasToken = token || localStorage.getItem("token");
  if (!hasToken) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />

      {/* Protected routes with uniform shell + header spacing */}
      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Dashboard">
                <Dashboard />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/inventory"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Inventory">
                <InventoryPage />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/locations"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Locations">
                <LocationList />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/locations/new"
        element={
          <RequireAuth>
            <Layout>
              <Page title="New location">
                <LocationForm />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/locations/:id"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Location details">
                <LocationDetail />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/products"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Products">
                <ProductList />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/products/upload"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Upload products">
                <ProductUpload />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/scan"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Scan">
                <ScanPage />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/warehouses"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Warehouses">
                <WarehouseList />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/warehouses/new"
        element={
          <RequireAuth>
            <Layout>
              <Page title="New warehouse">
                <WarehouseForm />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/zones"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Zones">
                <ZoneList />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/zones/new"
        element={
          <RequireAuth>
            <Layout>
              <Page title="New zone">
                <ZoneForm />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/zones/:id"
        element={
          <RequireAuth>
            <Layout>
              <Page title="Zone details">
                <ZoneDetail />
              </Page>
            </Layout>
          </RequireAuth>
        }
      />

      {/* Fallbacks */}
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
