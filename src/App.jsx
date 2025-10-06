import React, { useState } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import WebhookConfig from './components/WebhookConfig';
import AIAgentConfig from './components/AIAgentConfig';
import FlowVisualization from './components/FlowVisualization';
import ProspectionConfig from './components/ProspectionConfig';
import DatabaseManager from './components/DatabaseManager';



function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'webhook':
        return <WebhookConfig />;
      case 'ai-agent':
        return <AIAgentConfig />;
      case 'flow':
        return <FlowVisualization />;
      case 'prospection':
        return <ProspectionConfig />;
      case 'database':
        return <DatabaseManager />;
      default:
        return <Dashboard />;
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className={`app ${isMobileMenuOpen ? 'mobile-menu-open' : ''}`}>
      <header className="app-header">
        <div className="header-content">
          <img src="/Logo MK.png" alt="Logo Meraki" style={{ height: '50px', marginRight: '20px' }} />
          <h1>Automação N8N</h1>
        </div>
        
        <button 
          className="mobile-menu-toggle" 
          onClick={toggleMobileMenu}
          aria-label="Toggle mobile menu"
        >
          <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
        </button>

        <nav className={`navigation ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => handleTabClick('dashboard')}
          >
            Painel
          </button>
          <button 
            className={activeTab === 'webhook' ? 'active' : ''}
            onClick={() => handleTabClick('webhook')}
          >
            Webhook
          </button>
          <button 
            className={activeTab === 'ai-agent' ? 'active' : ''}
            onClick={() => handleTabClick('ai-agent')}
          >
            Agente IA
          </button>
          <button 
            className={activeTab === 'flow' ? 'active' : ''}
            onClick={() => handleTabClick('flow')}
          >
            Fluxo
          </button>
          <button 
            className={activeTab === 'prospection' ? 'active' : ''}
            onClick={() => handleTabClick('prospection')}
          >
            Prospecções
          </button>
          <button 
            className={activeTab === 'database' ? 'active' : ''}
            onClick={() => handleTabClick('database')}
          >
            Banco de Dados
          </button>
        </nav>
        
        {isMobileMenuOpen && <div className="mobile-menu-overlay" onClick={toggleMobileMenu}></div>}
      </header>
      
      <main className="app-main">
        {renderActiveComponent()}
      </main>
    </div>
  );
}

export default App;