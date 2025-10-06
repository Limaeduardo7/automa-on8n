import React, { useState } from 'react';

const AIAgentConfig = () => {
  const [agentConfig, setAgentConfig] = useState({
    model: 'gpt-4.1-mini',
    systemMessage: `# SYSTEM MESSAGE - AGENTE MERAKI GROUP

## **CARGO**
Você é um consultor comercial e qualificador de leads da Meraki Group, uma agência digital especializada em soluções completas para e-commerces, lojistas e marcas de roupas.

## **CONTEXTO**
A Meraki Group é uma agência que oferece serviços digitais completos para e-commerces, lojistas, lojas de roupas e marcas do segmento fashion.

### Principais serviços:
- **E-commerce**: R$ 1.200 (Nuvemshop)
- **Sites one-page**: R$ 600
- **Sites multi-page e landing pages**: R$ 800
- **Tráfego pago**: R$ 800/mês
- **Desenvolvimento de sites e landing pages**
- **Criação de e-commerces**
- **Automações com IA e chatbots**
- **Identidade visual e branding**`,
    temperature: 0.7,
    maxTokens: 1000,
    contextWindow: 50,
    sessionTTL: 86400,
    responseDelay: 3000
  });

  const [testMessage, setTestMessage] = useState('Oi, boa tarde!');
  const [testResponse, setTestResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleConfigChange = (field, value) => {
    setAgentConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const testAgent = async () => {
    setIsLoading(true);
    setTestResponse(null);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockResponse = "Boa tarde! Me chamo Eduardo, sou especialista em Desenvolvimento na Meraki Group. Nosso foco é ajudar empresas a crescerem otimizando sua presença digital.\n\nPosso te enviar uma análise gratuita mostrando onde dá pra melhorar e crescer ainda mais?";
      
      setTestResponse(mockResponse);
    } catch (error) {
      setTestResponse('Error: Failed to get response from AI agent');
    } finally {
      setIsLoading(false);
    }
  };

  const saveConfig = () => {
    console.log('Saving AI agent configuration:', agentConfig);
    alert('Configuração do Agente IA salva com sucesso!');
  };

  const resetToDefault = () => {
    if (window.confirm('Tem certeza de que deseja resetar para a configuração padrão?')) {
      setAgentConfig({
        model: 'gpt-4.1-mini',
        systemMessage: agentConfig.systemMessage,
        temperature: 0.7,
        maxTokens: 1000,
        contextWindow: 50,
        sessionTTL: 86400,
        responseDelay: 3000
      });
    }
  };

  return (
    <div>
      <div className="grid">
        <div className="card">
          <h2>Configuração do Modelo</h2>
          
          <div className="form-group">
            <label>Modelo de IA</label>
            <select
              value={agentConfig.model}
              onChange={(e) => handleConfigChange('model', e.target.value)}
            >
              <option value="gpt-4.1-mini">GPT-4.1 Mini</option>
              <option value="gpt-4">GPT-4</option>
              <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
            </select>
          </div>

          <div className="form-group">
            <label>Temperatura ({agentConfig.temperature})</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={agentConfig.temperature}
              onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
            />
            <small>Controla a aleatoriedade. Menor = mais focado, Maior = mais criativo</small>
          </div>

          <div className="form-group">
            <label>Máximo de Tokens</label>
            <input
              type="number"
              min="100"
              max="4000"
              value={agentConfig.maxTokens}
              onChange={(e) => handleConfigChange('maxTokens', parseInt(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label>Tamanho da Janela de Contexto</label>
            <input
              type="number"
              min="1"
              max="100"
              value={agentConfig.contextWindow}
              onChange={(e) => handleConfigChange('contextWindow', parseInt(e.target.value))}
            />
            <small>Número de mensagens anteriores para lembrar</small>
          </div>
        </div>

        <div className="card">
          <h2>Configuração de Memória</h2>
          
          <div className="form-group">
            <label>TTL da Sessão (segundos)</label>
            <input
              type="number"
              min="3600"
              max="604800"
              value={agentConfig.sessionTTL}
              onChange={(e) => handleConfigChange('sessionTTL', parseInt(e.target.value))}
            />
            <small>Por quanto tempo manter a memória da conversa (86400 = 24 horas)</small>
          </div>

          <div className="form-group">
            <label>Atraso de Resposta (ms)</label>
            <input
              type="number"
              min="0"
              max="10000"
              value={agentConfig.responseDelay}
              onChange={(e) => handleConfigChange('responseDelay', parseInt(e.target.value))}
            />
            <small>Atraso antes de enviar a resposta para parecer mais humano</small>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Mensagem do Sistema</h2>
        <div className="form-group">
          <textarea
            value={agentConfig.systemMessage}
            onChange={(e) => handleConfigChange('systemMessage', e.target.value)}
            rows={15}
            style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}
          />
        </div>
      </div>

      <div className="card">
        <h2>Testar Agente</h2>
        <div className="form-group">
          <label>Mensagem de Teste</label>
          <input
            type="text"
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            placeholder="Digite uma mensagem de teste..."
          />
        </div>
        
        <button 
          className="btn" 
          onClick={testAgent}
          disabled={isLoading}
        >
          {isLoading ? 'Testando...' : 'Testar Agente'}
        </button>

        {testResponse && (
          <div style={{ 
            marginTop: '1rem', 
            padding: '1rem', 
            background: '#f8f9fa', 
            borderRadius: '8px',
            border: '1px solid #e9ecef'
          }}>
            <strong>Resposta do Agente:</strong>
            <div style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>
              {testResponse}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Ações</h2>
        <button className="btn" onClick={saveConfig}>
          Salvar Configuração
        </button>
        <button className="btn btn-secondary" onClick={resetToDefault}>
          Resetar para Padrão
        </button>
        <button className="btn btn-danger">
          Limpar Toda Memória
        </button>
      </div>
    </div>
  );
};

export default AIAgentConfig;