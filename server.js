const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.SERVER_PORT || 5000;

app.use(cors());
app.use(express.json());

// Configuração da conexão PostgreSQL
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'testdb',
  port: process.env.DB_PORT || 5432,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
};

// Pool de conexões PostgreSQL padrão
const pool = new Pool(dbConfig);

// Função para criar pool com configuração customizada
function createCustomPool(customConfig) {
  return new Pool({
    host: customConfig.host || dbConfig.host,
    user: customConfig.user || dbConfig.user,
    password: customConfig.password || dbConfig.password,
    database: customConfig.database || dbConfig.database,
    port: customConfig.port || dbConfig.port,
    ssl: customConfig.ssl ? { rejectUnauthorized: false } : false
  });
}

// Função para obter pool (padrão ou customizado)
function getPool(req) {
  const customConfig = req.headers['x-db-config'];
  if (customConfig) {
    try {
      const config = JSON.parse(customConfig);
      return createCustomPool(config);
    } catch (error) {
      console.error('Erro ao processar configuração customizada:', error);
    }
  }
  return pool;
}

// Função para testar conexão
async function testConnection() {
  try {
    const client = await pool.connect();
    console.log('Conectado ao PostgreSQL com sucesso!');
    console.log(`Host: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`Database: ${dbConfig.database}`);
    client.release();
  } catch (error) {
    console.error('Erro ao conectar com PostgreSQL:', error);
    console.log('Aviso: Falha na conexão inicial. Configure através da interface.');
  }
}

// Testar conexão na inicialização (não crítico se falhar)
testConnection();

// Rota para listar dados de uma tabela
app.get('/api/database/:database/tables/:table', async (req, res) => {
  try {
    const { table } = req.params;
    const allowedTables = ['clientes', 'clientes2', 'clientesteste'];
    
    if (!allowedTables.includes(table)) {
      return res.status(400).json({ error: 'Tabela não permitida' });
    }

    const currentPool = getPool(req);
    const client = await currentPool.connect();
    
    try {
      // Buscar estrutura da tabela (colunas) - PostgreSQL syntax
      const columnsQuery = `
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = $1 
        ORDER BY ordinal_position
      `;
      const columnsResult = await client.query(columnsQuery, [table]);
      const columnNames = columnsResult.rows.map(row => row.column_name);
      
      // Buscar dados da tabela
      const dataQuery = `SELECT * FROM ${table} ORDER BY id DESC`;
      const dataResult = await client.query(dataQuery);
      
      res.json({
        columns: columnNames,
        data: dataResult.rows
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Erro ao buscar dados:', error);
    res.status(500).json({ error: 'Erro interno do servidor', details: error.message });
  }
});

// Rota para criar novo registro
app.post('/api/database/:database/tables/:table', async (req, res) => {
  try {
    const { table } = req.params;
    const data = req.body;
    const allowedTables = ['clientes', 'clientes2', 'clientesteste'];
    
    if (!allowedTables.includes(table)) {
      return res.status(400).json({ error: 'Tabela não permitida' });
    }

    const currentPool = getPool(req);
    const client = await currentPool.connect();
    
    try {
      // Remover campo 'id' se existir (auto increment)
      delete data.id;
      
      const columns = Object.keys(data);
      const values = Object.values(data);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      
      const query = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING id`;
      const result = await client.query(query, values);
      
      res.json({ 
        success: true, 
        insertId: result.rows[0].id,
        message: 'Registro criado com sucesso' 
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Erro ao criar registro:', error);
    res.status(500).json({ error: 'Erro interno do servidor', details: error.message });
  }
});

// Rota para atualizar registro
app.put('/api/database/:database/tables/:table/:id', async (req, res) => {
  try {
    const { table, id } = req.params;
    const data = req.body;
    const allowedTables = ['clientes', 'clientes2', 'clientesteste'];
    
    if (!allowedTables.includes(table)) {
      return res.status(400).json({ error: 'Tabela não permitida' });
    }

    const currentPool = getPool(req);
    const client = await currentPool.connect();
    
    try {
      // Remover campo 'id' dos dados de atualização
      delete data.id;
      
      const columns = Object.keys(data);
      const values = Object.values(data);
      const setClause = columns.map((col, index) => `${col} = $${index + 1}`).join(', ');
      
      const query = `UPDATE ${table} SET ${setClause} WHERE id = $${columns.length + 1}`;
      const result = await client.query(query, [...values, id]);
      
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Registro não encontrado' });
      }
      
      res.json({ 
        success: true, 
        message: 'Registro atualizado com sucesso' 
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Erro ao atualizar registro:', error);
    res.status(500).json({ error: 'Erro interno do servidor', details: error.message });
  }
});

// Rota para deletar registro
app.delete('/api/database/:database/tables/:table/:id', async (req, res) => {
  try {
    const { table, id } = req.params;
    const allowedTables = ['clientes', 'clientes2', 'clientesteste'];
    
    if (!allowedTables.includes(table)) {
      return res.status(400).json({ error: 'Tabela não permitida' });
    }

    const currentPool = getPool(req);
    const client = await currentPool.connect();
    
    try {
      const query = `DELETE FROM ${table} WHERE id = $1`;
      const result = await client.query(query, [id]);
      
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Registro não encontrado' });
      }
      
      res.json({ 
        success: true, 
        message: 'Registro deletado com sucesso' 
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Erro ao deletar registro:', error);
    res.status(500).json({ error: 'Erro interno do servidor', details: error.message });
  }
});

// Rota para importação em lote (CSV)
app.post('/api/database/:database/tables/:table/import-csv', async (req, res) => {
  try {
    const { table } = req.params;
    const { data } = req.body;
    const allowedTables = ['clientes', 'clientes2', 'clientesteste'];
    
    if (!allowedTables.includes(table)) {
      return res.status(400).json({ error: 'Tabela não permitida' });
    }

    if (!Array.isArray(data) || data.length === 0) {
      return res.status(400).json({ error: 'Dados inválidos' });
    }

    const currentPool = getPool(req);
    const client = await currentPool.connect();
    
    try {
      let insertedCount = 0;
      
      // Usar transação para melhor performance e consistência
      await client.query('BEGIN');
      
      // Inserir registros um por vez para evitar problemas
      for (const record of data) {
        try {
          // Remover campo 'id' se existir
          delete record.id;
          
          const columns = Object.keys(record);
          const values = Object.values(record);
          const placeholders = columns.map((_, index) => `$${index + 1}`);
          
          const query = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')})`;
          await client.query(query, values);
          insertedCount++;
        } catch (recordError) {
          console.error('Erro ao inserir registro:', recordError);
          // Continue com os próximos registros
        }
      }
      
      await client.query('COMMIT');
      
      res.json({ 
        success: true, 
        insertedCount,
        totalRecords: data.length,
        message: `${insertedCount} de ${data.length} registros importados com sucesso` 
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Erro na importação CSV:', error);
    res.status(500).json({ error: 'Erro interno do servidor', details: error.message });
  }
});

// Rota para testar conexão com configuração customizada
app.post('/api/test-connection', async (req, res) => {
  try {
    const config = req.body;
    
    if (!config.host || !config.user || !config.password || !config.database) {
      return res.status(400).json({ error: 'Configuração incompleta. Host, usuário, senha e database são obrigatórios.' });
    }

    const testPool = createCustomPool(config);
    const client = await testPool.connect();
    
    // Testar se consegue acessar o banco e listar tabelas
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('clientes', 'clientes2', 'clientesteste')
    `);
    
    client.release();
    await testPool.end();
    
    const tables = result.rows.map(row => row.table_name);
    
    res.json({ 
      success: true,
      message: `Conexão bem-sucedida! Encontradas ${tables.length} tabelas: ${tables.join(', ')}`,
      tables
    });
  } catch (error) {
    console.error('Erro no teste de conexão:', error);
    res.status(500).json({ 
      error: 'Falha na conexão',
      details: error.message 
    });
  }
});

// Rota de teste
app.get('/api/test', (req, res) => {
  res.json({ message: 'API funcionando!', timestamp: new Date().toISOString() });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor backend rodando na porta ${PORT}`);
  console.log(`URL da API: http://localhost:${PORT}/api`);
});

module.exports = app;