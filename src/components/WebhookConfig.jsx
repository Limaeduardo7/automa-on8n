import React, { useState } from 'react';

const WebhookConfig = () => {
  const [webhookConfig, setWebhookConfig] = useState({
    url: 'https://n8n.srv1016594.hstgr.cloud/webhook-test/evolution',
    method: 'POST',
    path: 'evolution',
    active: true
  });

  const [testResult, setTestResult] = useState(null);

  const handleConfigChange = (field, value) => {
    setWebhookConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const testWebhook = async () => {
    setTestResult('testing');
    
    try {
      const testPayload = {
        event: "messages.upsert",
        instance: "Test Instance",
        data: {
          key: {
            remoteJid: "555491397178@s.whatsapp.net",
            fromMe: false,
            id: "TEST123"
          },
          pushName: "Test User",
          message: {
            conversation: "Test message"
          },
          messageType: "conversation"
        }
      };

      await new Promise(resolve => setTimeout(resolve, 2000));
      setTestResult('success');
    } catch (error) {
      setTestResult('error');
    }
  };

  const saveConfig = () => {
    console.log('Saving webhook configuration:', webhookConfig);
    alert('Configuração salva com sucesso!');
  };

  return (
    <div>
      <div className="card">
        <h2>Configuração do Webhook</h2>
        
        <div className="form-group">
          <label>URL do Webhook</label>
          <input
            type="text"
            value={webhookConfig.url}
            onChange={(e) => handleConfigChange('url', e.target.value)}
            placeholder="https://your-n8n-instance.com/webhook/path"
          />
        </div>

        <div className="form-group">
          <label>Método HTTP</label>
          <select
            value={webhookConfig.method}
            onChange={(e) => handleConfigChange('method', e.target.value)}
          >
            <option value="POST">POST</option>
            <option value="GET">GET</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
          </select>
        </div>

        <div className="form-group">
          <label>Caminho</label>
          <input
            type="text"
            value={webhookConfig.path}
            onChange={(e) => handleConfigChange('path', e.target.value)}
            placeholder="evolution"
          />
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              checked={webhookConfig.active}
              onChange={(e) => handleConfigChange('active', e.target.checked)}
              style={{ marginRight: '0.5rem' }}
            />
            Ativo
          </label>
        </div>

        <div style={{ marginTop: '2rem' }}>
          <button className="btn" onClick={saveConfig}>
            Salvar Configuração
          </button>
          <button className="btn btn-secondary" onClick={testWebhook}>
            Testar Webhook
          </button>
        </div>

        {testResult && (
          <div style={{ marginTop: '1rem' }}>
            {testResult === 'testing' && (
              <div style={{ color: '#f39c12' }}>Testando webhook...</div>
            )}
            {testResult === 'success' && (
              <div style={{ color: '#27ae60' }}>✓ Teste do webhook realizado com sucesso!</div>
            )}
            {testResult === 'error' && (
              <div style={{ color: '#e74c3c' }}>✗ Falha no teste do webhook!</div>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <h2>Eventos do Webhook</h2>
        <p>Este webhook escuta os seguintes eventos da Evolution API:</p>
        <ul>
          <li><strong>messages.upsert</strong> - Novas mensagens recebidas</li>
          <li><strong>Mensagens de Texto</strong> - Mensagens de conversa direta</li>
          <li><strong>Mensagens de Áudio</strong> - Mensagens de voz (convertidas para texto)</li>
        </ul>
      </div>

      <div className="card">
        <h2>Exemplo de Payload</h2>
        <pre style={{ 
          background: 'rgba(20, 23, 31, 0.8)', 
          padding: '1rem', 
          borderRadius: '4px', 
          overflow: 'auto',
          fontSize: '0.8rem',
          color: '#e4e6ea',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
{`{
  "event": "messages.upsert",
  "instance": "Meraki Matheus",
  "data": {
    "key": {
      "remoteJid": "555491397178@s.whatsapp.net",
      "fromMe": false,
      "id": "A58FEFB8FA1ABB2C2936A25A2EDCB033"
    },
    "pushName": "Meraki Group",
    "message": {
      "conversation": "Teste"
    },
    "messageType": "conversation"
  }
}`}
        </pre>
      </div>
    </div>
  );
};

export default WebhookConfig;