import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import ServiceArea from "./pages/ServiceArea";
import Services from "./pages/Services";
import HowItWorks from "./pages/HowItWorks";
import Booking from "./pages/Booking";
import Auth from "./pages/Auth";
import PlumberApply from "./pages/PlumberApply";
import Plumbers from "./pages/Plumbers";
import Feedback from "./pages/Feedback";
import Admin from "./pages/Admin";
import CustomerDashboard from "./pages/CustomerDashboard";
import PlumberDashboard from "./pages/PlumberDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/plumbers/:city" element={<ServiceArea />} />
          <Route path="/services" element={<Services />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/book" element={<Booking />} />
          <Route path="/directory" element={<Plumbers />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/auth/:mode" element={<Auth />} />
          <Route path="/plumber/apply" element={<PlumberApply />} />
          <Route path="/plumber/dashboard" element={<PlumberDashboard />} />
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/admin" element={<Admin />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
