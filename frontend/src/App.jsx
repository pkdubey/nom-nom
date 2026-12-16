import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import CustomerPortal from './pages/CustomerPortal.jsx';
import RestaurantPortal from './pages/RestaurantPortal.jsx';
import RiderPortal from './pages/RiderPortal.jsx';
import AdminPortal from './pages/AdminPortal.jsx';
import MobilePreview from './pages/MobilePreview.jsx';
import InfoPage from './pages/InfoPage.jsx';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#FFF9F5]">
          <div className="card max-w-md w-full p-6 space-y-3 text-center">
            <h2 className="text-lg font-extrabold text-red-600">Something went wrong</h2>
            <p className="text-xs text-stone-600">{this.state.error.message}</p>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#16A34A] text-white text-xs font-bold"
            >
              Reset Session &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<CustomerPortal />} />
        <Route path="/restaurant" element={<RestaurantPortal />} />
        <Route path="/rider" element={<RiderPortal />} />
        <Route path="/admin" element={<AdminPortal />} />
        <Route path="/mobile-preview" element={<MobilePreview />} />
        <Route path="/privacy" element={<InfoPage page="privacy" />} />
        <Route path="/security" element={<InfoPage page="security" />} />
        <Route path="/terms" element={<InfoPage page="terms" />} />
        <Route path="/support" element={<InfoPage page="support" />} />
        <Route path="/report-fraud" element={<InfoPage page="report-fraud" />} />
        <Route path="/blog" element={<InfoPage page="blog" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
