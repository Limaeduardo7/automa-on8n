# Como Executar o Sistema

## Problema Identificado
O erro `ERR_BLOCKED_BY_CLIENT` indica que:
1. **O servidor backend não está rodando** OU
2. **AdBlock/extensões estão bloqueando localhost**

## Solução

### 1. Iniciar o Servidor Backend
Abra um terminal e execute:
```bash
cd /mnt/c/Users/Eduar/Desktop/N8N
npm run server
```

Você deve ver:
```
Servidor backend rodando na porta 5000
Conectado ao PostgreSQL com sucesso!
```

### 2. Executar o Frontend (em outro terminal)
```bash
cd /mnt/c/Users/Eduar/Desktop/N8N
npm start
```

### 3. Ou Executar Tudo de Uma Vez
```bash
npm run dev
```

## Se Ainda Houver Problema

### Desativar AdBlock/Extensões
1. **Desative AdBlock** para localhost
2. **Desative outras extensões** que podem bloquear requisições
3. **Use modo incógnito** se necessário

### Verificar Portas
1. Backend deve rodar na porta **5000**
2. Frontend deve rodar na porta **3000**

### Configurar Conexão
1. Clique em **"⚙️ Configurar DB"**
2. Use as credenciais:
   - Host: `31.97.165.161`
   - Usuário: `postgres`
   - Senha: `executive21`
   - Database: `testdb`
   - Porta: `5432`
3. Clique em **"🔗 Testar Conexão"**
4. Se der sucesso, clique em **"💾 Salvar e Usar"**

## URLs de Acesso
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Teste API:** http://localhost:5000/api/test

## Comandos Úteis

```bash
# Ver se o servidor está rodando
ps aux | grep node

# Parar servidor (se necessário)
pkill -f "node server.js"

# Ver logs do servidor
tail -f logs.txt
```