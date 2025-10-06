# Configuração do Sistema de Gerenciamento de Banco de Dados PostgreSQL

## Pré-requisitos

1. **PostgreSQL** rodando na sua VPS
2. **Node.js** instalado localmente
3. Banco de dados `testdb` criado no PostgreSQL da VPS
4. Tabelas `clientes`, `clientes2` e `clientesteste` criadas na VPS
5. Firewall da VPS configurado para permitir conexões na porta PostgreSQL (5432)

## Configuração

### 1. Configurar variáveis de ambiente

Edite o arquivo `.env` na raiz do projeto:

```env
# Configuração do banco PostgreSQL da VPS
DB_HOST=SEU_IP_VPS_AQUI
DB_USER=postgres
DB_PASSWORD=SUA_SENHA_POSTGRES
DB_NAME=testdb
DB_PORT=5432

# Porta do servidor backend
SERVER_PORT=5000

# SSL configuração (descomente se necessário)
# DB_SSL=true
```

**IMPORTANTE:** 
- Substitua `SEU_IP_VPS_AQUI` pelo IP da sua VPS
- Substitua `SUA_SENHA_POSTGRES` pela sua senha do PostgreSQL da VPS

### 2. Configurar PostgreSQL na VPS

Certifique-se de que o PostgreSQL está configurado corretamente na sua VPS:

#### Verificar se as tabelas existem no banco `testdb`:

#### Tabela `clientes`
```sql
CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255),
    email VARCHAR(255),
    telefone VARCHAR(20),
    empresa VARCHAR(255),
    cidade VARCHAR(100),
    estado VARCHAR(10),
    cep VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Tabela `clientes2`
```sql
CREATE TABLE clientes2 (
    id SERIAL PRIMARY KEY,
    nome_completo VARCHAR(255),
    email_contato VARCHAR(255),
    celular VARCHAR(20),
    whatsapp VARCHAR(20),
    razao_social VARCHAR(255),
    cnpj VARCHAR(20),
    endereco TEXT,
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    uf VARCHAR(10),
    cep VARCHAR(20),
    observacoes TEXT,
    data_cadastro DATE
);
```

#### Tabela `clientesteste`
```sql
CREATE TABLE clientesteste (
    id SERIAL PRIMARY KEY,
    cliente_nome VARCHAR(255),
    cliente_email VARCHAR(255),
    telefone_principal VARCHAR(20),
    telefone_secundario VARCHAR(20),
    tipo_cliente VARCHAR(50),
    status_ativo VARCHAR(20),
    segmento_mercado VARCHAR(100),
    valor_medio_pedido DECIMAL(10,2),
    ultima_compra DATE,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Configurar acesso remoto PostgreSQL na VPS

**No servidor VPS, edite os arquivos de configuração:**

#### postgresql.conf
```
listen_addresses = '*'  # ou o IP específico
port = 5432
```

#### pg_hba.conf
Adicione linha para permitir conexões remotas:
```
host    testdb    postgres    0.0.0.0/0    md5
```

**Reinicie o PostgreSQL:**
```bash
sudo systemctl restart postgresql
```

**Configure o firewall:**
```bash
sudo ufw allow 5432/tcp
```

## Como Executar

### Opção 1: Executar tudo de uma vez (Recomendado)
```bash
npm run dev
```

Este comando inicia simultaneamente:
- Backend API na porta 5000
- Frontend React na porta 3000

### Opção 2: Executar separadamente

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm start
```

## Uso do Sistema

1. Acesse `http://localhost:3000`
2. Vá na aba "Banco de Dados"
3. Selecione uma das tabelas: `clientes`, `clientes2` ou `clientesteste`
4. Os dados reais do banco serão carregados automaticamente

### Funcionalidades Disponíveis

- ✅ **Visualizar dados** - Todos os registros da tabela selecionada
- ✅ **Adicionar registros** - Botão "Adicionar Registro"
- ✅ **Editar registros** - Botão "Editar" em cada linha
- ✅ **Deletar registros** - Botão "Deletar" em cada linha
- ✅ **Importar CSV** - Botão "Importar CSV" com mapeamento de colunas
- ✅ **Indicadores de loading** - Feedback visual durante operações
- ✅ **Tratamento de erros** - Mensagens de erro claras

## Endpoints da API

- `GET /api/database/testdb/tables/{tabela}` - Listar dados
- `POST /api/database/testdb/tables/{tabela}` - Criar registro
- `PUT /api/database/testdb/tables/{tabela}/{id}` - Atualizar registro
- `DELETE /api/database/testdb/tables/{tabela}/{id}` - Deletar registro
- `POST /api/database/testdb/tables/{tabela}/import-csv` - Importar CSV

## Troubleshooting

### Erro de conexão PostgreSQL
- Verifique se o PostgreSQL está rodando na VPS
- Confirme as credenciais e IP da VPS no arquivo `.env`
- Teste conectividade: `telnet SEU_IP_VPS 5432`
- Verifique se o firewall da VPS permite a porta 5432
- Confirme configurações do pg_hba.conf e postgresql.conf

### Erro CORS
- O backend já está configurado com CORS habilitado
- Certifique-se de que as portas 3000 e 5000 estão livres

### Tabela não encontrada
- Verifique se as tabelas existem no banco `testdb`
- Execute os scripts SQL de criação das tabelas

### Falha na importação CSV
- Verifique o formato do CSV (UTF-8, vírgula como separador)
- Certifique-se de mapear pelo menos uma coluna
- Primeira linha deve conter os cabeçalhos

## Segurança

⚠️ **ATENÇÃO:** Este sistema é para uso em desenvolvimento/demonstração. Para produção:

1. Implementar autenticação/autorização
2. Validação de dados mais robusta
3. Sanitização de queries SQL
4. HTTPS obrigatório
5. Rate limiting
6. Logs de auditoria