import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Define a URL base da API
// Em produção (Netlify), usa o caminho relativo que será redirecionado para a function
// Em desenvolvimento local, usa o servidor Express na porta 5000
const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? '/api'
  : `${(process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')}/api`;

const DatabaseManager = () => {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [newRow, setNewRow] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCsvImport, setShowCsvImport] = useState(false);
  const [csvData, setCsvData] = useState([]);
  const [csvPreview, setCsvPreview] = useState([]);
  const [csvColumns, setCsvColumns] = useState([]);
  const [columnMapping, setColumnMapping] = useState({});
  const [importStep, setImportStep] = useState('upload');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Removido: configuração de DB agora é via variáveis de ambiente

  useEffect(() => {
    setTables([
      'clientes', 'clientes2', 'clientesteste'
    ]);
  }, []);

  useEffect(() => {
    if (selectedTable) {
      loadTableData(selectedTable);
    }
  }, [selectedTable]);

  const loadTableData = async (tableName) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`${API_BASE_URL}/database/testdb/tables/${tableName}`);
      const { columns, data } = response.data;
      
      setColumns(columns);
      setTableData(data);
      setNewRow(columns.reduce((acc, col) => ({ ...acc, [col]: '' }), {}));
    } catch (error) {
      console.error('Erro ao carregar dados da tabela:', error);
      
      let errorMessage = 'Erro ao carregar dados';

      if (error.code === 'ERR_NETWORK') {
        if (process.env.NODE_ENV === 'production') {
          errorMessage = 'Erro de conexão. Verifique as variáveis de ambiente no Netlify.';
        } else {
          errorMessage = 'Modo desenvolvimento: Execute "npm run dev" para testar localmente ou faça deploy na Netlify.';
        }
      } else if (error.message.includes('ERR_BLOCKED_BY_CLIENT')) {
        errorMessage = 'Requisição bloqueada por extensão do navegador';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.details) {
        errorMessage = error.response.data.details;
      } else {
        errorMessage = error.message;
      }

      setError(errorMessage);
      
      // Fallback para dados mockados em caso de erro
      console.log('Usando dados mockados como fallback...');
      const mockData = {
        clientes: {
          columns: ['id', 'nome', 'email', 'telefone', 'empresa', 'cidade', 'estado', 'cep', 'created_at', 'updated_at'],
          data: []
        },
        clientes2: {
          columns: ['id', 'nome_completo', 'email_contato', 'celular', 'whatsapp', 'razao_social', 'cnpj', 'endereco', 'bairro', 'cidade', 'uf', 'cep', 'observacoes', 'data_cadastro'],
          data: []
        },
        clientesteste: {
          columns: ['id', 'cliente_nome', 'cliente_email', 'telefone_principal', 'telefone_secundario', 'tipo_cliente', 'status_ativo', 'segmento_mercado', 'valor_medio_pedido', 'ultima_compra', 'data_criacao', 'data_atualizacao'],
          data: []
        }
      };
      
      const tableInfo = mockData[tableName] || { columns: [], data: [] };
      setColumns(tableInfo.columns);
      setTableData(tableInfo.data);
      setNewRow(tableInfo.columns.reduce((acc, col) => ({ ...acc, [col]: '' }), {}));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (rowIndex) => {
    setEditingRow(rowIndex);
    setIsEditing(true);
  };

  const handleSave = async (rowIndex) => {
    setLoading(true);
    
    try {
      const record = tableData[rowIndex];
      await axios.put(`${API_BASE_URL}/database/testdb/tables/${selectedTable}/${record.id}`, record);
      
      setEditingRow(null);
      setIsEditing(false);
      console.log('Dados salvos com sucesso:', record);
      
      // Recarregar dados para garantir sincronia
      await loadTableData(selectedTable);
    } catch (error) {
      console.error('Erro ao salvar dados:', error);
      setError(`Erro ao salvar: ${error.response?.data?.error || error.message}`);
      // Reverter alterações em caso de erro
      await loadTableData(selectedTable);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingRow(null);
    setIsEditing(false);
    loadTableData(selectedTable);
  };

  const handleDelete = async (rowIndex) => {
    if (window.confirm('Tem certeza que deseja deletar este registro?')) {
      setLoading(true);
      
      try {
        const record = tableData[rowIndex];
        await axios.delete(`${API_BASE_URL}/database/testdb/tables/${selectedTable}/${record.id}`);
        
        console.log('Registro deletado com sucesso:', record);
        
        // Recarregar dados para garantir sincronia
        await loadTableData(selectedTable);
      } catch (error) {
        console.error('Erro ao deletar registro:', error);
        setError(`Erro ao deletar: ${error.response?.data?.error || error.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleInputChange = (rowIndex, column, value) => {
    const newData = [...tableData];
    newData[rowIndex][column] = value;
    setTableData(newData);
  };

  const handleAddNew = async () => {
    setLoading(true);
    
    try {
      await axios.post(`${API_BASE_URL}/database/testdb/tables/${selectedTable}`, newRow);
      
      setNewRow(columns.reduce((acc, col) => ({ ...acc, [col]: '' }), {}));
      setShowAddForm(false);
      console.log('Novo registro adicionado com sucesso:', newRow);
      
      // Recarregar dados para garantir sincronia
      await loadTableData(selectedTable);
    } catch (error) {
      console.error('Erro ao adicionar registro:', error);
      setError(`Erro ao adicionar: ${error.response?.data?.error || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleNewRowChange = (column, value) => {
    setNewRow({ ...newRow, [column]: value });
  };

  const parseCsv = (text) => {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(header => header.trim().replace(/"/g, ''));
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(value => value.trim().replace(/"/g, ''));
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      data.push(row);
    }
    
    return { headers, data };
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'text/csv') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const { headers, data } = parseCsv(e.target.result);
          setCsvColumns(headers);
          setCsvData(data);
          setCsvPreview(data.slice(0, 5));
          setImportStep('preview');
          
          const initialMapping = {};
          headers.forEach(csvCol => {
            const matchingCol = columns.find(col => 
              col.toLowerCase() === csvCol.toLowerCase() ||
              col.toLowerCase().includes(csvCol.toLowerCase()) ||
              csvCol.toLowerCase().includes(col.toLowerCase())
            );
            initialMapping[csvCol] = matchingCol || '';
          });
          setColumnMapping(initialMapping);
        } catch (error) {
          alert('Erro ao processar arquivo CSV. Verifique o formato.');
        }
      };
      reader.readAsText(file);
    } else {
      alert('Por favor, selecione um arquivo CSV válido.');
    }
  };

  const handleColumnMapping = (csvColumn, dbColumn) => {
    setColumnMapping({ ...columnMapping, [csvColumn]: dbColumn });
  };

  const importCsvData = async () => {
    setLoading(true);
    
    try {
      const mappedData = csvData.map(row => {
        const newRow = {};
        Object.entries(columnMapping).forEach(([csvCol, dbCol]) => {
          if (dbCol && dbCol !== 'id') {
            newRow[dbCol] = row[csvCol] || '';
          }
        });
        return newRow;
      });

      const response = await axios.post(`${API_BASE_URL}/database/testdb/tables/${selectedTable}/import-csv`, {
        data: mappedData
      });

      setShowCsvImport(false);
      setImportStep('upload');
      setCsvData([]);
      setCsvPreview([]);
      setCsvColumns([]);
      setColumnMapping({});
      
      console.log('Dados CSV importados:', response.data);
      alert(response.data.message || `${mappedData.length} registros importados com sucesso!`);
      
      // Recarregar dados para garantir sincronia
      await loadTableData(selectedTable);
    } catch (error) {
      console.error('Erro na importação CSV:', error);
      setError(`Erro na importação: ${error.response?.data?.error || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const resetCsvImport = () => {
    setShowCsvImport(false);
    setImportStep('upload');
    setCsvData([]);
    setCsvPreview([]);
    setCsvColumns([]);
    setColumnMapping({});
  };

  // Removido: funções de configuração de DB (agora via variáveis de ambiente)

  return (
    <div className="database-manager">
      <div className="database-header">
        <h2>Gerenciador de Banco de Dados</h2>
        <div className="header-actions">
          <div className="table-selector">
            <label>Selecionar Tabela:</label>
            <select
              value={selectedTable || ''}
              onChange={(e) => setSelectedTable(e.target.value)}
              className="table-select"
              disabled={loading}
            >
              <option value="">Selecione uma tabela</option>
              {tables.map(table => (
                <option key={table} value={table}>{table}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)} className="error-close">×</button>
        </div>
      )}

      {loading && (
        <div className="loading-indicator">
          <span>🔄 Carregando...</span>
        </div>
      )}


      {selectedTable && (
        <div className="table-container">
          <div className="table-actions">
            <h3>Tabela: {selectedTable}</h3>
            <div className="table-action-buttons">
              <button 
                className="btn btn-primary"
                onClick={() => setShowAddForm(true)}
                disabled={isEditing}
              >
                Adicionar Registro
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => setShowCsvImport(true)}
                disabled={isEditing}
              >
                Importar CSV
              </button>
            </div>
          </div>

          {showAddForm && (
            <div className="add-form">
              <h4>Adicionar Novo Registro</h4>
              <div className="form-grid">
                {columns.filter(col => col !== 'id').map(column => (
                  <div key={column} className="form-field">
                    <label>{column}:</label>
                    <input
                      type="text"
                      value={newRow[column] || ''}
                      onChange={(e) => handleNewRowChange(column, e.target.value)}
                      placeholder={`Digite ${column}`}
                    />
                  </div>
                ))}
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" onClick={handleAddNew}>
                  Salvar
                </button>
                <button className="btn btn-secondary" onClick={() => setShowAddForm(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {showCsvImport && (
            <div className="csv-import-modal">
              <div className="csv-import-content">
                {importStep === 'upload' && (
                  <div className="csv-upload-step">
                    <h4>Importar Dados de CSV</h4>
                    <p>Selecione um arquivo CSV para importar dados na tabela {selectedTable}</p>
                    <div className="file-upload-area">
                      <input
                        type="file"
                        accept=".csv"
                        onChange={handleFileUpload}
                        className="file-input"
                        id="csv-file-input"
                      />
                      <label htmlFor="csv-file-input" className="file-upload-label">
                        <span>📁 Escolher arquivo CSV</span>
                      </label>
                    </div>
                    <div className="csv-format-info">
                      <h5>Formato esperado:</h5>
                      <ul>
                        <li>Arquivo CSV com cabeçalhos na primeira linha</li>
                        <li>Dados separados por vírgula</li>
                        <li>Encoding UTF-8</li>
                      </ul>
                    </div>
                    <div className="csv-actions">
                      <button className="btn btn-secondary" onClick={resetCsvImport}>
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                {importStep === 'preview' && (
                  <div className="csv-preview-step">
                    <h4>Pré-visualização e Mapeamento</h4>
                    <p>Mapeie as colunas do CSV para as colunas da tabela {selectedTable}</p>
                    
                    <div className="column-mapping">
                      <h5>Mapeamento de Colunas</h5>
                      <div className="mapping-grid">
                        {csvColumns.map(csvCol => (
                          <div key={csvCol} className="mapping-row">
                            <div className="csv-column">
                              <label>CSV: {csvCol}</label>
                            </div>
                            <div className="arrow">→</div>
                            <div className="db-column">
                              <select
                                value={columnMapping[csvCol] || ''}
                                onChange={(e) => handleColumnMapping(csvCol, e.target.value)}
                                className="mapping-select"
                              >
                                <option value="">Não mapear</option>
                                {columns.filter(col => col !== 'id').map(col => (
                                  <option key={col} value={col}>{col}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="csv-preview">
                      <h5>Pré-visualização dos Dados ({csvPreview.length} de {csvData.length} registros)</h5>
                      <div className="preview-table-wrapper">
                        <table className="preview-table">
                          <thead>
                            <tr>
                              {csvColumns.map(col => (
                                <th key={col}>{col}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {csvPreview.map((row, index) => (
                              <tr key={index}>
                                {csvColumns.map(col => (
                                  <td key={col}>{row[col]}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="csv-actions">
                      <button className="btn btn-secondary" onClick={resetCsvImport}>
                        Cancelar
                      </button>
                      <button 
                        className="btn btn-primary" 
                        onClick={importCsvData}
                        disabled={Object.values(columnMapping).every(val => !val)}
                      >
                        Importar {csvData.length} Registros
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map(column => (
                    <th key={column}>{column}</th>
                  ))}
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map((row, rowIndex) => (
                  <tr key={row.id || rowIndex}>
                    {columns.map(column => (
                      <td key={column}>
                        {editingRow === rowIndex && column !== 'id' ? (
                          <input
                            type="text"
                            value={row[column] || ''}
                            onChange={(e) => handleInputChange(rowIndex, column, e.target.value)}
                            className="edit-input"
                          />
                        ) : (
                          <span>{row[column]}</span>
                        )}
                      </td>
                    ))}
                    <td>
                      <div className="action-buttons">
                        {editingRow === rowIndex ? (
                          <>
                            <button 
                              className="btn-small btn-success"
                              onClick={() => handleSave(rowIndex)}
                            >
                              Salvar
                            </button>
                            <button 
                              className="btn-small btn-secondary"
                              onClick={handleCancel}
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              className="btn-small btn-primary"
                              onClick={() => handleEdit(rowIndex)}
                              disabled={isEditing}
                            >
                              Editar
                            </button>
                            <button 
                              className="btn-small btn-danger"
                              onClick={() => handleDelete(rowIndex)}
                              disabled={isEditing}
                            >
                              Deletar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="table-info">
            <p>Total de registros: {tableData.length}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatabaseManager;