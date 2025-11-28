import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { ServicesPage } from './pages/ServicesPage';
import { CreateServicePage } from './pages/CreateServicePage';
import { EditServicePage } from './pages/EditServicePage';
import { DependenciesPage } from './pages/DependenciesPage';
import { DatabasesPage } from './pages/DatabasesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { CommandPalette } from './components/features/CommandPalette';
import { useGlobalHotkeys } from './hooks/useHotkeys';

function App() {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Глобальные горячие клавиши
  useGlobalHotkeys({
    onOpenCommandPalette: () => {
      setIsCommandPaletteOpen(true);
    },
    onSave: () => {
      console.log('Save');
      // TODO: Реализовать сохранение
    },
    onEscape: () => {
      setIsCommandPaletteOpen(false);
    },
    onNewService: () => {
      window.location.href = '/services/new';
    },
    onSearch: () => {
      setIsCommandPaletteOpen(true);
    },
  });

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/new" element={<CreateServicePage />} />
          <Route path="/services/:id" element={<ServiceDetailPage />} />
          <Route path="/services/:id/edit" element={<EditServicePage />} />
          <Route path="/dependencies" element={<DependenciesPage />} />
          <Route path="/databases" element={<DatabasesPage />} />
          <Route path="*" element={<div className="p-8">404 - Page Not Found</div>} />
        </Routes>

        {/* Command Palette */}
        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
        />
      </div>
    </Router>
  );
}

export default App;
