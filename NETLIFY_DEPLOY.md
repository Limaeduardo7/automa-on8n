# Deploy na Netlify - Instruções

## ⚠️ IMPORTANTE: Arquivos Necessários

Certifique-se que estes arquivos existem no repositório antes do deploy:
- ✅ `netlify.toml` (na raiz do projeto)
- ✅ `netlify/functions/api.js`
- ✅ `netlify/functions/package.json`

## Passo 0: Commit e Push dos Arquivos

Antes de fazer deploy, faça commit das alterações:

```bash
git add .
git commit -m "Configure Netlify Functions for PostgreSQL"
git push
```

## Passo 1: Fazer Deploy do Site

1. Acesse [netlify.com](https://netlify.com) e faça login
2. Clique em "Add new site" > "Import an existing project"
3. Conecte seu repositório Git (GitHub, GitLab, etc.)
4. Configure as opções de build:
   - **Build command**: `npm run build`
   - **Publish directory**: `build`
   - **Functions directory**: `netlify/functions`

   ⚠️ **IMPORTANTE**: Essas configurações já estão no `netlify.toml`, mas verifique se foram detectadas corretamente

## Passo 2: Configurar Variáveis de Ambiente

Após o deploy, você precisa configurar as variáveis de ambiente para conectar ao banco PostgreSQL da VPS:

1. No dashboard do Netlify, vá em **Site configuration** > **Environment variables**
2. Adicione as seguintes variáveis:

```
DB_HOST=31.97.165.161
DB_USER=postgres
DB_PASSWORD=1d090efc32ce39ed85a4950519170fbd7013669a50addcf166875f90a46e7033
DB_NAME=testdb
DB_PORT=5432
DB_SSL=false
```

3. Clique em "Save" após adicionar cada variável

## Passo 3: Fazer Redeploy

Depois de adicionar as variáveis de ambiente:

1. Vá em **Deploys**
2. Clique em **Trigger deploy** > **Deploy site**

## Passo 4: Testar

Após o deploy:

1. Acesse a URL do seu site (ex: `https://seu-site.netlify.app`)
2. Navegue até a página "Banco de Dados"
3. Selecione uma tabela
4. Verifique se os dados do PostgreSQL aparecem

## Como Funciona

- **Frontend React**: Compilado e servido estaticamente pela Netlify
- **Backend API**: Executado como Netlify Serverless Functions
- **Banco de Dados**: PostgreSQL na VPS (31.97.165.161)

## Arquitetura

```
Usuário → Netlify CDN (React Build)
              ↓
        Netlify Functions (API)
              ↓
        PostgreSQL na VPS (31.97.165.161:5432)
```

## Rotas da API

Todas as rotas `/api/*` são redirecionadas para `/.netlify/functions/api`:

- `GET /api/database/testdb/tables/{table}` - Listar dados
- `POST /api/database/testdb/tables/{table}` - Criar registro
- `PUT /api/database/testdb/tables/{table}/{id}` - Atualizar registro
- `DELETE /api/database/testdb/tables/{table}/{id}` - Deletar registro
- `POST /api/database/testdb/tables/{table}/import-csv` - Importar CSV

## Desenvolvimento Local

Para desenvolvimento local, ainda pode usar o servidor Express:

```bash
npm run dev
```

Isso inicia tanto o React quanto o servidor backend local.

## Troubleshooting

### Erro de conexão com o banco

Verifique se:
1. As variáveis de ambiente foram configuradas corretamente no Netlify
2. O servidor PostgreSQL na VPS está acessível pela internet
3. As credenciais estão corretas

### Functions não funcionam (Erro 404)

Se você receber erro 404 ao acessar `/api/*`:

1. **Verifique se o `netlify.toml` está na raiz do projeto** (não dentro de `.netlify/`)
2. **Confirme que os arquivos foram commitados no Git**:
   ```bash
   git status
   # Deve mostrar que netlify.toml e netlify/functions/ estão no repositório
   ```
3. **Faça um novo deploy**:
   - No dashboard, vá em **Deploys** > **Trigger deploy** > **Clear cache and deploy site**
4. **Verifique os logs**:
   - Vá em **Functions** no menu lateral
   - Você deve ver a function `api` listada
   - Clique nela para ver os logs
5. **Teste a function diretamente**:
   - Acesse: `https://seu-site.netlify.app/.netlify/functions/api/test`
   - Deve retornar: `{"message":"API funcionando!","timestamp":"..."}`

### Erro 404 persistente

Se ainda tiver erro 404:
1. Delete o site no Netlify
2. Faça um novo deploy do zero
3. Configure as variáveis de ambiente novamente
