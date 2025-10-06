import React, { useState } from 'react';

const FlowVisualization = () => {
  const [selectedNode, setSelectedNode] = useState(null);

  const flowNodes = [
    {
      id: 'webhook',
      name: 'Webhook',
      type: 'trigger',
      description: 'Recebe mensagens da Evolution API',
      status: 'active'
    },
    {
      id: 'dados',
      name: 'Extraçãо de Dados',
      type: 'processor',
      description: 'Extrai dados de instância, remoteJid e mensagem',
      status: 'active'
    },
    {
      id: 'switch',
      name: 'Roteador de Tipo de Mensagem',
      type: 'router',
      description: 'Roteia baseado no tipo de mensagem (texto/áudio)',
      status: 'active'
    },
    {
      id: 'text-message',
      name: 'Mensagem de Texto',
      type: 'processor',
      description: 'Processa mensagens de texto',
      status: 'active'
    },
    {
      id: 'audio-processing',
      name: 'Processamento de Áudio',
      type: 'processor',
      description: 'Converte áudio para texto usando Groq Whisper',
      status: 'active'
    },
    {
      id: 'fromme-check',
      name: 'Verificação De Mim',
      type: 'condition',
      description: 'Verifica se a mensagem é do próprio bot',
      status: 'active'
    },
    {
      id: 'block-check',
      name: 'Verificação de Bloqueio',
      type: 'condition',
      description: 'Verifica se o usuário está bloqueado no Redis',
      status: 'active'
    },
    {
      id: 'ai-agent',
      name: 'Agente IA',
      type: 'ai',
      description: 'OpenAI GPT-4 processa mensagem com contexto',
      status: 'active'
    },
    {
      id: 'send-response',
      name: 'Enviar Resposta',
      type: 'action',
      description: 'Envia resposta via Evolution API',
      status: 'active'
    },
    {
      id: 'memory-manager',
      name: 'Gerenciador de Memória',
      type: 'storage',
      description: 'Gerencia contexto de conversa no Redis',
      status: 'active'
    }
  ];

  const getNodeColor = (type) => {
    const colors = {
      trigger: '#e74c3c',
      processor: '#3498db',
      router: '#f39c12',
      condition: '#9b59b6',
      ai: '#27ae60',
      action: '#2c3e50',
      storage: '#16a085'
    };
    return colors[type] || '#95a5a6';
  };

  const NodeComponent = ({ node, onClick }) => (
    <div 
      className="flow-node" 
      style={{ 
        borderColor: getNodeColor(node.type),
        borderWidth: selectedNode?.id === node.id ? '3px' : '2px',
        cursor: 'pointer',
        backgroundColor: selectedNode?.id === node.id ? '#f8f9fa' : 'white'
      }}
      onClick={() => onClick(node)}
    >
      <div style={{ 
        fontWeight: 'bold', 
        color: getNodeColor(node.type),
        marginBottom: '0.5rem' 
      }}>
        {node.name}
      </div>
      <div style={{ fontSize: '0.8rem', color: '#666' }}>
        {node.type}
      </div>
      <div style={{ 
        fontSize: '0.7rem', 
        marginTop: '0.5rem',
        color: node.status === 'active' ? '#27ae60' : '#e74c3c'
      }}>
        ● {node.status}
      </div>
    </div>
  );

  const ArrowComponent = ({ direction = 'down' }) => (
    <div 
      className="flow-arrow" 
      style={{ 
        transform: direction === 'right' ? 'rotate(-90deg)' : 'none'
      }}
    >
      ↓
    </div>
  );

  return (
    <div>
      <div className="card">
        <h2>Visualização do Fluxo de Trabalho</h2>
        <p>Clique em qualquer nó para ver detalhes</p>
      </div>

      <div className="flow-layout" style={{ display: 'flex', gap: '2rem' }}>
        <div className="flow-main" style={{ flex: 2 }}>
          <div className="card">
            <div className="flow-container">
              {/* Row 1: Webhook */}
              <div className="flow-row">
                <NodeComponent 
                  node={flowNodes[0]} 
                  onClick={setSelectedNode}
                />
              </div>
              
              <ArrowComponent />
              
              {/* Row 2: Data Extraction */}
              <div className="flow-row">
                <NodeComponent 
                  node={flowNodes[1]} 
                  onClick={setSelectedNode}
                />
              </div>
              
              <ArrowComponent />
              
              {/* Row 3: Message Type Switch */}
              <div className="flow-row">
                <NodeComponent 
                  node={flowNodes[2]} 
                  onClick={setSelectedNode}
                />
              </div>
              
              <ArrowComponent />
              
              {/* Row 4: Message Processing */}
              <div className="flow-row">
                <NodeComponent 
                  node={flowNodes[3]} 
                  onClick={setSelectedNode}
                />
                <div style={{ margin: '0 1rem', color: '#666' }}>OR</div>
                <NodeComponent 
                  node={flowNodes[4]} 
                  onClick={setSelectedNode}
                />
              </div>
              
              <ArrowComponent />
              
              {/* Row 5: From Me Check */}
              <div className="flow-row">
                <NodeComponent 
                  node={flowNodes[5]} 
                  onClick={setSelectedNode}
                />
              </div>
              
              <ArrowComponent />
              
              {/* Row 6: Block Check */}
              <div className="flow-row">
                <NodeComponent 
                  node={flowNodes[6]} 
                  onClick={setSelectedNode}
                />
              </div>
              
              <ArrowComponent />
              
              {/* Row 7: AI Processing */}
              <div className="flow-row">
                <NodeComponent 
                  node={flowNodes[7]} 
                  onClick={setSelectedNode}
                />
                <ArrowComponent direction="right" />
                <NodeComponent 
                  node={flowNodes[9]} 
                  onClick={setSelectedNode}
                />
              </div>
              
              <ArrowComponent />
              
              {/* Row 8: Send Response */}
              <div className="flow-row">
                <NodeComponent 
                  node={flowNodes[8]} 
                  onClick={setSelectedNode}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flow-details" style={{ flex: 1 }}>
          <div className="card">
            <h2>Detalhes do Nó</h2>
            {selectedNode ? (
              <div>
                <h3 style={{ color: getNodeColor(selectedNode.type) }}>
                  {selectedNode.name}
                </h3>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Tipo:</strong> {selectedNode.type}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Status:</strong> 
                  <span style={{ 
                    color: selectedNode.status === 'active' ? '#27ae60' : '#e74c3c',
                    marginLeft: '0.5rem'
                  }}>
                    {selectedNode.status}
                  </span>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Descrição:</strong>
                </div>
                <p style={{ color: '#666' }}>
                  {selectedNode.description}
                </p>
                
                {selectedNode.id === 'ai-agent' && (
                  <div style={{ marginTop: '1rem' }}>
                    <h4>Configuração:</h4>
                    <ul style={{ color: '#666', fontSize: '0.9rem' }}>
                      <li>Modelo: GPT-4.1 Mini</li>
                      <li>Temperatura: 0.7</li>
                      <li>Máx. Tokens: 1000</li>
                      <li>Memória: Redis Chat Memory</li>
                    </ul>
                  </div>
                )}
                
                {selectedNode.id === 'webhook' && (
                  <div style={{ marginTop: '1rem' }}>
                    <h4>Configuração:</h4>
                    <ul style={{ color: '#666', fontSize: '0.9rem' }}>
                      <li>Método: POST</li>
                      <li>Caminho: /evolution</li>
                      <li>Eventos: messages.upsert</li>
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p style={{ color: '#666' }}>
                Selecione um nó do fluxo para ver seus detalhes.
              </p>
            )}
          </div>

          <div className="card">
            <h2>Estatísticas do Fluxo</h2>
            <div style={{ fontSize: '0.9rem' }}>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Total de Nós:</strong> {flowNodes.length}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Nós Ativos:</strong> {flowNodes.filter(n => n.status === 'active').length}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Tempo de Processamento:</strong> ~2.5s médio
              </div>
              <div>
                <strong>Taxa de Sucesso:</strong> 98.5%
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlowVisualization;