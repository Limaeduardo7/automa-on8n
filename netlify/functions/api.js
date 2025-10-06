const { Pool } = require('pg');

// Configuração da conexão PostgreSQL
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'testdb',
  port: process.env.DB_PORT || 5432,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
};

// Pool de conexões PostgreSQL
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
function getPool(headers) {
  const customConfig = headers['x-db-config'];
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

// Handler principal da Netlify Function
exports.handler = async (event, context) => {
  // Configurar CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, x-db-config',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Responder OPTIONS para CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  try {
    const path = event.path.replace('/.netlify/functions/api', '');
    const method = event.httpMethod;
    const pathParts = path.split('/').filter(p => p);

    // Rota de teste
    if (pathParts.length === 0 || (pathParts[0] === 'test' && method === 'GET')) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          message: 'API funcionando!',
          timestamp: new Date().toISOString()
        })
      };
    }

    // Rota para testar conexão
    if (pathParts[0] === 'test-connection' && method === 'POST') {
      const config = JSON.parse(event.body || '{}');

      if (!config.host || !config.user || !config.password || !config.database) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({
            error: 'Configuração incompleta. Host, usuário, senha e database são obrigatórios.'
          })
        };
      }

      const testPool = createCustomPool(config);
      const client = await testPool.connect();

      const result = await client.query(`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name IN ('clientes', 'clientes2', 'clientesteste')
      `);

      client.release();
      await testPool.end();

      const tables = result.rows.map(row => row.table_name);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          message: `Conexão bem-sucedida! Encontradas ${tables.length} tabelas: ${tables.join(', ')}`,
          tables
        })
      };
    }

    // Rotas de database
    if (pathParts[0] === 'database') {
      const database = pathParts[1];
      const tableName = pathParts[3];
      const allowedTables = ['clientes', 'clientes2', 'clientesteste'];

      if (!allowedTables.includes(tableName)) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Tabela não permitida' })
        };
      }

      const currentPool = getPool(event.headers);
      const client = await currentPool.connect();

      try {
        // GET - Listar dados da tabela
        if (method === 'GET') {
          const columnsQuery = `
            SELECT column_name
            FROM information_schema.columns
            WHERE table_name = $1
            ORDER BY ordinal_position
          `;
          const columnsResult = await client.query(columnsQuery, [tableName]);
          const columnNames = columnsResult.rows.map(row => row.column_name);

          const dataQuery = `SELECT * FROM ${tableName} ORDER BY id DESC`;
          const dataResult = await client.query(dataQuery);

          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
              columns: columnNames,
              data: dataResult.rows
            })
          };
        }

        // POST - Criar novo registro ou importar CSV
        if (method === 'POST') {
          const body = JSON.parse(event.body || '{}');

          // Importação CSV
          if (pathParts[4] === 'import-csv') {
            const { data } = body;

            if (!Array.isArray(data) || data.length === 0) {
              return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ error: 'Dados inválidos' })
              };
            }

            let insertedCount = 0;
            await client.query('BEGIN');

            try {
              for (const record of data) {
                try {
                  delete record.id;

                  const columns = Object.keys(record);
                  const values = Object.values(record);
                  const placeholders = columns.map((_, index) => `$${index + 1}`);

                  const query = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders.join(', ')})`;
                  await client.query(query, values);
                  insertedCount++;
                } catch (recordError) {
                  console.error('Erro ao inserir registro:', recordError);
                }
              }

              await client.query('COMMIT');

              return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                  success: true,
                  insertedCount,
                  totalRecords: data.length,
                  message: `${insertedCount} de ${data.length} registros importados com sucesso`
                })
              };
            } catch (error) {
              await client.query('ROLLBACK');
              throw error;
            }
          }

          // Criar registro único
          const data = body;
          delete data.id;

          const columns = Object.keys(data);
          const values = Object.values(data);
          const placeholders = columns.map((_, index) => `$${index + 1}`);

          const query = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING id`;
          const result = await client.query(query, values);

          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
              success: true,
              insertId: result.rows[0].id,
              message: 'Registro criado com sucesso'
            })
          };
        }

        // PUT - Atualizar registro
        if (method === 'PUT') {
          const id = pathParts[4];
          const data = JSON.parse(event.body || '{}');
          delete data.id;

          const columns = Object.keys(data);
          const values = Object.values(data);
          const setClause = columns.map((col, index) => `${col} = $${index + 1}`).join(', ');

          const query = `UPDATE ${tableName} SET ${setClause} WHERE id = $${columns.length + 1}`;
          const result = await client.query(query, [...values, id]);

          if (result.rowCount === 0) {
            return {
              statusCode: 404,
              headers,
              body: JSON.stringify({ error: 'Registro não encontrado' })
            };
          }

          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
              success: true,
              message: 'Registro atualizado com sucesso'
            })
          };
        }

        // DELETE - Deletar registro
        if (method === 'DELETE') {
          const id = pathParts[4];

          const query = `DELETE FROM ${tableName} WHERE id = $1`;
          const result = await client.query(query, [id]);

          if (result.rowCount === 0) {
            return {
              statusCode: 404,
              headers,
              body: JSON.stringify({ error: 'Registro não encontrado' })
            };
          }

          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
              success: true,
              message: 'Registro deletado com sucesso'
            })
          };
        }
      } finally {
        client.release();
      }
    }

    // Rota não encontrada
    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: 'Rota não encontrada' })
    };

  } catch (error) {
    console.error('Erro na function:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Erro interno do servidor',
        details: error.message
      })
    };
  }
};
