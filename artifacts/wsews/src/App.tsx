import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Reservoirs from "@/pages/reservoirs";
import ReservoirDetail from "@/pages/reservoir-detail";
import Forecast from "@/pages/forecast";
import Heatmap from "@/pages/heatmap";
import Predict from "@/pages/predict";
import Simulate from "@/pages/simulate";
import Recommendations from "@/pages/recommendations";
import Alerts from "@/pages/alerts";
import Datasets from "@/pages/datasets";
import Models from "@/pages/models";
import Advisor from "@/pages/advisor";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function Router() {
  const [location] = useLocation();
  const isHome = location === "/";

  if (isHome) {
    return (
      <Switch>
        <Route path="/" component={Home} />
      </Switch>
    );
  }

  return (
    <Layout>
      <Switch>
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/reservoirs" component={Reservoirs} />
        <Route path="/reservoirs/:id" component={ReservoirDetail} />
        <Route path="/forecast" component={Forecast} />
        <Route path="/heatmap" component={Heatmap} />
        <Route path="/predict" component={Predict} />
        <Route path="/simulate" component={Simulate} />
        <Route path="/recommendations" component={Recommendations} />
        <Route path="/alerts" component={Alerts} />
        <Route path="/datasets" component={Datasets} />
        <Route path="/models" component={Models} />
        <Route path="/advisor" component={Advisor} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
