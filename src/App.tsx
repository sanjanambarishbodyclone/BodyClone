import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, ProtectedRoute } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import AuthConfirmPending from "./pages/AuthConfirmPending";
import AuthCallback from "./pages/AuthCallback";
import AdminAuth from "./pages/AdminAuth";
import AdminDashboard from "./pages/AdminDashboard";
import Dashboard from "./pages/Dashboard";
import HealthHistory from "./pages/HealthHistory";
import ClinicalReports from "./pages/ClinicalReports";
import SurgeryHistory from "./pages/SurgeryHistory";
import Allergies from "./pages/Allergies";
import PatientProfile from "./pages/PatientProfile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/auth/signup" element={<Auth />} />
            <Route path="/auth/confirm-pending" element={<AuthConfirmPending />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/admin/auth" element={<AdminAuth />} />
            <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/health-history" element={<ProtectedRoute><HealthHistory /></ProtectedRoute>} />
            <Route path="/clinical-reports" element={<ProtectedRoute><ClinicalReports /></ProtectedRoute>} />
            <Route path="/surgery-history" element={<ProtectedRoute><SurgeryHistory /></ProtectedRoute>} />
            <Route path="/allergies" element={<ProtectedRoute><Allergies /></ProtectedRoute>} />
            <Route path="/patient/:userId" element={<PatientProfile />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
