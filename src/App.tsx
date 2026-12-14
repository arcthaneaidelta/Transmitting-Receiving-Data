import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SimulationProvider } from './simulation/SimulationContext';
import { LoadingScreen } from './components/LoadingScreen';
import { ToastContainer } from './components/ToastContainer';
import { WorkstationLayout } from './layouts/WorkstationLayout';
import { LandingPage } from './pages/LandingPage';
import { WorkspaceOverviewPage } from './pages/WorkspaceOverviewPage';
import { DataAcquisitionPage } from './pages/DataAcquisitionPage';
import { PacketInspectorPage } from './pages/PacketInspectorPage';
import { DataDecoderPage } from './pages/DataDecoderPage';
import { VisualizationPage } from './pages/VisualizationPage';
import { DataGeneratorPage } from './pages/DataGeneratorPage';
import { TransmitConsolePage } from './pages/TransmitConsolePage';
import { SessionHistoryPage } from './pages/SessionHistoryPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [loaded, setLoaded] = useState(false);

  return (
    <SimulationProvider>
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<WorkstationLayout />}>
            <Route path="/workspace" element={<WorkspaceOverviewPage />} />
            <Route path="/workspace/acquisition" element={<DataAcquisitionPage />} />
            <Route path="/workspace/inspector" element={<PacketInspectorPage />} />
            <Route path="/workspace/decoder" element={<DataDecoderPage />} />
            <Route path="/workspace/visualization" element={<VisualizationPage />} />
            <Route path="/workspace/generator" element={<DataGeneratorPage />} />
            <Route path="/workspace/transmission" element={<TransmitConsolePage />} />
            <Route path="/workspace/history" element={<SessionHistoryPage />} />
            <Route path="/documentation" element={<DocumentationPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <ToastContainer />
    </SimulationProvider>
  );
}

export default App;
