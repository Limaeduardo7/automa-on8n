import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalMessages: 0,
    activeInstances: 0,
    successRate: 0,
    avgResponseTime: 0
  });

  const [recentActivity, setRecentActivity] = useState([
    { id: 1, time: '12:30', user: 'Meraki Group', message: 'Teste', status: 'sucesso' },
    { id: 2, time: '12:25', user: 'Cliente 1', message: 'Oi, boa tarde', status: 'sucesso' },
    { id: 3, time: '12:20', user: 'Cliente 2', message: 'Qual o preço do site?', status: 'sucesso' }
  ]);

  useEffect(() => {
    setStats({
      totalMessages: 247,
      activeInstances: 3,
      successRate: 98.5,
      avgResponseTime: 1.2
    });
  }, []);

  return (
    <div>
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>{stats.totalMessages}</h3>
          <p>Total de Mensagens</p>
        </div>
        <div className="metric-card">
          <h3>{stats.activeInstances}</h3>
          <p>Instâncias Ativas</p>
        </div>
        <div className="metric-card">
          <h3>{stats.successRate}%</h3>
          <p>Taxa de Sucesso</p>
        </div>
        <div className="metric-card">
          <h3>{stats.avgResponseTime}s</h3>
          <p>Tempo Médio de Resposta</p>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <h2>Status do Sistema</h2>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Status do Webhook:</strong> 
            <span className="status-indicator status-active" style={{ marginLeft: '1rem' }}>
              Ativo
            </span>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Agente IA:</strong> 
            <span className="status-indicator status-active" style={{ marginLeft: '1rem' }}>
              Executando
            </span>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Memória Redis:</strong> 
            <span className="status-indicator status-active" style={{ marginLeft: '1rem' }}>
              Conectado
            </span>
          </div>
          <div>
            <strong>Evolution API:</strong> 
            <span className="status-indicator status-active" style={{ marginLeft: '1rem' }}>
              Conectado
            </span>
          </div>
        </div>

        <div className="card">
          <h2>Atividade Recente</h2>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {recentActivity.map(activity => (
              <div key={activity.id} className="activity-item" style={{ 
                padding: '0.8rem', 
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: '600', marginBottom: '0.2rem' }}>
                    {activity.user}
                  </div>
                  <div style={{ color: '#666', fontSize: '0.9rem' }}>
                    {activity.message}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.8rem', color: '#999' }}>
                    {activity.time}
                  </div>
                  <span className={`status-indicator ${activity.status === 'sucesso' ? 'status-active' : 'status-inactive'}`}>
                    {activity.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Ações Rápidas</h2>
        <button className="btn">Ver Logs</button>
        <button className="btn btn-secondary">Exportar Dados</button>
        <button className="btn btn-danger">Resetar Memória</button>
      </div>
    </div>
  );
};

export default Dashboard;