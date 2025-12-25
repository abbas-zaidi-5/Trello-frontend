import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Landing } from './pages/Landing';
import { Home } from './pages/Home';
import { Results } from './pages/Results';
import { Refine } from './pages/Refine';
import { CaseStudies } from './pages/CaseStudies';
import { BulkScore } from './pages/BulkScore';
import { CompanyDetails } from './pages/CompanyDetails';
import { ScoredCompanies } from './pages/ScoredCompanies';
import { Layout } from './components/Layout';
import { PublicLayout } from './components/PublicLayout';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <PublicLayout>
                <Landing />
              </PublicLayout>
            }
          />
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <Layout>
                  <Home />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/results/:id"
            element={<Results />}
          />
          <Route
            path="/refine"
            element={
              <ProtectedRoute>
                <Layout>
                  <Refine />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/case-studies"
            element={
              <ProtectedRoute>
                <Layout>
                  <CaseStudies />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/company-details"
            element={
              <ProtectedRoute>
                <Layout>
                  <CompanyDetails />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/bulk-score"
            element={<BulkScore />}
          />
          <Route
            path="/scored-companies"
            element={
              <ProtectedRoute>
                <Layout>
                  <ScoredCompanies />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
