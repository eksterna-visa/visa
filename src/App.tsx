import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VisaWizardPage } from './features/visa/VisaWizardPage';
import { VisaAdminPage } from './features/visa/admin/VisaAdminPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/vize" element={<VisaWizardPage />} />
        <Route path="/vize/admin" element={<VisaAdminPage />} />
        <Route path="/admin/vize" element={<VisaAdminPage />} />
        <Route path="/" element={<Navigate to="/vize" replace />} />
        <Route path="*" element={<Navigate to="/vize" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
