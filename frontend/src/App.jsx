import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import { AppProvider } from './context/AppContext'
import AgriculturalAssistantPage from './pages/AgriculturalAssistantPage'
import CropDiseaseDetectionPage from './pages/CropDiseaseDetectionPage'
import DashboardPage from './pages/DashboardPage'
import SettingsPage from './pages/SettingsPage'
import SmartIrrigationPage from './pages/SmartIrrigationPage'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/assistant" element={<AgriculturalAssistantPage />} />
            <Route
              path="/disease-detection"
              element={<CropDiseaseDetectionPage />}
            />
            <Route path="/irrigation" element={<SmartIrrigationPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
