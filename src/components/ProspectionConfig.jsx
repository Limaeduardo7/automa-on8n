import React, { useState, useEffect } from 'react';

const ProspectionConfig = () => {
  const [prospectionConfig, setProspectionConfig] = useState({
    cronSchedule: '8',
    batchSize: 50,
    messageText: 'Olá, tudo bem?',
    instanceName: 'Meraki',
    delayMin: 2.5,
    delayMax: 5,
    stopHour: 19,
    active: true
  });

  const [dbConfig, setDbConfig] = useState({
    host: 'localhost',
    port: 5432,
    database: 'meraki_clientes',
    username: 'postgres',
    password: ''
  });

  const [stats, setStats] = useState({
    totalClients: 0,
    pendingClients: 0,
    sentToday: 0,
    successRate: 0
  });

  const [campaignStatus, setCampaignStatus] = useState({
    isRunning: false,
    nextExecution: '08:00',
    currentBatch: 0,
    progress: 0
  });

  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    setStats({
      totalClients: 1247,
      pendingClients: 89,
      sentToday: 42,
      successRate: 94.2
    });
  }, []);

  const handleConfigChange = (section, field, value) => {
    if (section === 'prospection') {
      setProspectionConfig(prev => ({
        ...prev,
        [field]: value
      }));
    } else if (section === 'database') {
      setDbConfig(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const testDatabaseConnection = async () => {
    setTestResult('testing');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setTestResult('success');
    } catch (error) {
      setTestResult('error');
    }
  };

  const startCampaign = () => {
    setCampaignStatus(prev => ({
      ...prev,
      isRunning: true,
      currentBatch: 1,
      progress: 0
    }));
    alert('Campanha de prospecção iniciada!');
  };

  const stopCampaign = () => {
    setCampaignStatus(prev => ({
      ...prev,
      isRunning: false,
      progress: 0
    }));
    alert('Campanha de prospecção pausada!');
  };

  const saveConfig = () => {
    console.log('Salvando configuração de prospecção:', { prospectionConfig, dbConfig });
    alert('Configuração salva com sucesso!');
  };

  return (
    <div>
      {/* Métricas */}
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>{stats.totalClients}</h3>
          <p>Total de Clientes</p>
        </div>
        <div className="metric-card">
          <h3>{stats.pendingClients}</h3>
          <p>Pendentes</p>
        </div>
        <div className="metric-card">
          <h3>{stats.sentToday}</h3>
          <p>Enviados Hoje</p>
        </div>
        <div className="metric-card">
          <h3>{stats.successRate}%</h3>
          <p>Taxa de Sucesso</p>
        </div>
      </div>

      <div className="grid">
        {/* Status da Campanha */}
        <div className="card">
          <h2>Status da Campanha</h2>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Status:</strong>
            <span className={`status-indicator ${campaignStatus.isRunning ? 'status-active' : 'status-inactive'}`} style={{ marginLeft: '1rem' }}>
              {campaignStatus.isRunning ? 'Executando' : 'Pausada'}
            </span>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Próxima Execução:</strong> {campaignStatus.nextExecution}
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Lote Atual:</strong> {campaignStatus.currentBatch}
          </div>
          <div style={{ marginBottom: '2rem' }}>
            <strong>Progresso:</strong> {campaignStatus.progress}%
          </div>
          
          <div>
            {!campaignStatus.isRunning ? (
              <button className="btn" onClick={startCampaign}>
                Iniciar Campanha
              </button>
            ) : (
              <button className="btn btn-danger" onClick={stopCampaign}>
                Pausar Campanha
              </button>
            )}
          </div>
        </div>

        {/* Configuração de Horários */}
        <div className="card">
          <h2>Configuração de Horários</h2>
          
          <div className="form-group">
            <label>Horário de Início (Cron)</label>
            <select
              value={prospectionConfig.cronSchedule}
              onChange={(e) => handleConfigChange('prospection', 'cronSchedule', e.target.value)}
            >
              <option value="8">08:00</option>
              <option value="9">09:00</option>
              <option value="10">10:00</option>
              <option value="11">11:00</option>
              <option value="14">14:00</option>
            </select>
          </div>

          <div className="form-group">
            <label>Horário de Parada</label>
            <select
              value={prospectionConfig.stopHour}
              onChange={(e) => handleConfigChange('prospection', 'stopHour', e.target.value)}
            >
              <option value="17">17:00</option>
              <option value="18">18:00</option>
              <option value="19">19:00</option>
              <option value="20">20:00</option>
              <option value="21">21:00</option>
            </select>
          </div>

          <div className="form-group">
            <label>Delay Mínimo (minutos)</label>
            <input
              type="number"
              min="1"
              max="10"
              step="0.5"
              value={prospectionConfig.delayMin}
              onChange={(e) => handleConfigChange('prospection', 'delayMin', parseFloat(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label>Delay Máximo (minutos)</label>
            <input
              type="number"
              min="2"
              max="15"
              step="0.5"
              value={prospectionConfig.delayMax}
              onChange={(e) => handleConfigChange('prospection', 'delayMax', parseFloat(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div className="grid">
        {/* Configuração da Mensagem */}
        <div className="card">
          <h2>Configuração da Mensagem</h2>
          
          <div className="form-group">
            <label>Instância WhatsApp</label>
            <input
              type="text"
              value={prospectionConfig.instanceName}
              onChange={(e) => handleConfigChange('prospection', 'instanceName', e.target.value)}
              placeholder="Nome da instância"
            />
          </div>

          <div className="form-group">
            <label>Texto da Mensagem</label>
            <textarea
              rows={4}
              value={prospectionConfig.messageText}
              onChange={(e) => handleConfigChange('prospection', 'messageText', e.target.value)}
              placeholder="Digite a mensagem a ser enviada..."
            />
          </div>

          <div className="form-group">
            <label>Tamanho do Lote</label>
            <input
              type="number"
              min="1"
              max="100"
              value={prospectionConfig.batchSize}
              onChange={(e) => handleConfigChange('prospection', 'batchSize', parseInt(e.target.value))}
            />
            <small>Número de clientes processados por execução</small>
          </div>
        </div>

        {/* Configuração do Banco de Dados */}
        <div className="card">
          <h2>Configuração do Banco de Dados</h2>
          
          <div className="form-group">
            <label>Host</label>
            <input
              type="text"
              value={dbConfig.host}
              onChange={(e) => handleConfigChange('database', 'host', e.target.value)}
              placeholder="localhost"
            />
          </div>

          <div className="form-group">
            <label>Porta</label>
            <input
              type="number"
              value={dbConfig.port}
              onChange={(e) => handleConfigChange('database', 'port', parseInt(e.target.value))}
              placeholder="5432"
            />
          </div>

          <div className="form-group">
            <label>Nome do Banco</label>
            <input
              type="text"
              value={dbConfig.database}
              onChange={(e) => handleConfigChange('database', 'database', e.target.value)}
              placeholder="meraki_clientes"
            />
          </div>

          <div className="form-group">
            <label>Usuário</label>
            <input
              type="text"
              value={dbConfig.username}
              onChange={(e) => handleConfigChange('database', 'username', e.target.value)}
              placeholder="postgres"
            />
          </div>

          <div className="form-group">
            <label>Senha</label>
            <input
              type="password"
              value={dbConfig.password}
              onChange={(e) => handleConfigChange('database', 'password', e.target.value)}
              placeholder="Digite a senha do banco"
            />
          </div>

          <button className="btn btn-secondary" onClick={testDatabaseConnection}>
            Testar Conexão
          </button>

          {testResult && (
            <div style={{ marginTop: '1rem' }}>
              {testResult === 'testing' && (
                <div style={{ color: '#f39c12' }}>Testando conexão...</div>
              )}
              {testResult === 'success' && (
                <div style={{ color: '#27ae60' }}>✓ Conexão bem-sucedida!</div>
              )}
              {testResult === 'error' && (
                <div style={{ color: '#e74c3c' }}>✗ Falha na conexão!</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Query SQL */}
      <div className="card">
        <h2>Query de Seleção</h2>
        <p>A query atual busca clientes com status 'pendente':</p>
        <pre style={{ 
          background: 'rgba(20, 23, 31, 0.7)', 
          padding: '1rem', 
          borderRadius: '4px', 
          overflow: 'auto',
          fontSize: '0.8rem',
          color: '#e4e6ea',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
{`SELECT id, nome, telefone 
FROM clientes 
WHERE status_envio = 'pendente' 
ORDER BY id 
LIMIT ${prospectionConfig.batchSize};`}
        </pre>
      </div>

      {/* Fluxo da Automação */}
      <div className="card">
        <h2>Fluxo da Automação</h2>
        <div className="flow-container">
          <div className="flow-row">
            <div className="flow-node" style={{ borderColor: '#e74c3c' }}>
              <div style={{ fontWeight: 'bold', color: '#e74c3c' }}>Cron Trigger</div>
              <div style={{ fontSize: '0.8rem' }}>Diário às {prospectionConfig.cronSchedule}:00</div>
            </div>
            <div className="flow-arrow">→</div>
            <div className="flow-node" style={{ borderColor: '#3498db' }}>
              <div style={{ fontWeight: 'bold', color: '#3498db' }}>Buscar Clientes</div>
              <div style={{ fontSize: '0.8rem' }}>PostgreSQL</div>
            </div>
            <div className="flow-arrow">→</div>
            <div className="flow-node" style={{ borderColor: '#f39c12' }}>
              <div style={{ fontWeight: 'bold', color: '#f39c12' }}>Dividir em Lotes</div>
              <div style={{ fontSize: '0.8rem' }}>1 por vez</div>
            </div>
          </div>
          
          <div className="flow-arrow">↓</div>
          
          <div className="flow-row">
            <div className="flow-node" style={{ borderColor: '#27ae60' }}>
              <div style={{ fontWeight: 'bold', color: '#27ae60' }}>Enviar Mensagem</div>
              <div style={{ fontSize: '0.8rem' }}>Evolution API</div>
            </div>
            <div className="flow-arrow">→</div>
            <div className="flow-node" style={{ borderColor: '#9b59b6' }}>
              <div style={{ fontWeight: 'bold', color: '#9b59b6' }}>Verificar Sucesso</div>
              <div style={{ fontSize: '0.8rem' }}>Condição</div>
            </div>
            <div className="flow-arrow">→</div>
            <div className="flow-node" style={{ borderColor: '#16a085' }}>
              <div style={{ fontWeight: 'bold', color: '#16a085' }}>Atualizar Status</div>
              <div style={{ fontSize: '0.8rem' }}>PostgreSQL</div>
            </div>
          </div>

          <div className="flow-arrow">↓</div>

          <div className="flow-row">
            <div className="flow-node" style={{ borderColor: '#34495e' }}>
              <div style={{ fontWeight: 'bold', color: '#34495e' }}>Aguardar</div>
              <div style={{ fontSize: '0.8rem' }}>{prospectionConfig.delayMin}-{prospectionConfig.delayMax} min</div>
            </div>
            <div className="flow-arrow">→</div>
            <div className="flow-node" style={{ borderColor: '#e67e22' }}>
              <div style={{ fontWeight: 'bold', color: '#e67e22' }}>Verificar Horário</div>
              <div style={{ fontSize: '0.8rem' }}>Parar às {prospectionConfig.stopHour}:00</div>
            </div>
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="card">
        <h2>Ações</h2>
        <button className="btn" onClick={saveConfig}>
          Salvar Configuração
        </button>
        <button className="btn btn-secondary">
          Exportar Logs
        </button>
        <button className="btn btn-danger">
          Resetar Status dos Clientes
        </button>
      </div>
    </div>
  );
};

export default ProspectionConfig;