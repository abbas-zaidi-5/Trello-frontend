import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Landing } from './pages/Landing';
import { Results } from './pages/Results';
import { Refine } from './pages/Refine';
import { CaseStudies } from './pages/CaseStudies';
import { BulkScore } from './pages/BulkScore';
import { CompanyDetails } from './pages/CompanyDetails';
import { ScoredCompanies } from './pages/ScoredCompanies';
import { Layout } from './components/Layout';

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
              <ProtectedRoute>
                <Layout>
                  <Landing />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/results/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <Results />
                </Layout>
              </ProtectedRoute>
            }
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
            element={
              <ProtectedRoute>
                <Layout>
                  <BulkScore />
                </Layout>
              </ProtectedRoute>
            }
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
