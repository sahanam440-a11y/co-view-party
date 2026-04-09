import { useEffect, lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import { Snowfall } from "./components/Snowfall";
import { useScreenshotProtection } from "./hooks/useScreenshotProtection";

const Room = lazy(() => import("./pages/Room"));
const ManagementLogin = lazy(() => import("./pages/ManagementLogin"));
const ManagementDashboard = lazy(() => import("./pages/ManagementDashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => {
  // Always use dark mode
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  // Screenshot & screen recording deterrents
  useScreenshotProtection();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Snowfall />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/room/:code" element={<Suspense fallback={<div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading room…</div>}><Room /></Suspense>} />
            <Route path="/management" element={<Suspense fallback={null}><ManagementLogin /></Suspense>} />
            <Route path="/management/dashboard" element={<Suspense fallback={null}><ManagementDashboard /></Suspense>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
