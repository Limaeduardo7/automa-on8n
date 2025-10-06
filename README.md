# N8N Agente Resposta - Interface React

Esta é uma interface visual baseada em React para gerenciar e monitorar a automação N8N Agente Resposta para o Meraki Group.

## Funcionalidades

- **Painel**: Monitoramento em tempo real de desempenho e estatísticas da automação
- **Configuração do Webhook**: Gerenciar configurações do webhook e testar conexões
- **Configuração do Agente IA**: Configurar parâmetros do modelo OpenAI e mensagens do sistema
- **Visualização do Fluxo**: Visualização interativa do fluxo de trabalho da automação

## Componentes

### Painel
- Métricas e estatísticas em tempo real
- Monitoramento do status do sistema
- Log de atividade recente
- Botões de ação rápida

### Configuração do Webhook
- Configuração de URL e método
- Funcionalidade de teste do webhook
- Exibição de payload de exemplo
- Informações sobre tipos de eventos

### Configuração do Agente IA
- Seleção de modelo (GPT-4.1 Mini, GPT-4, GPT-3.5 Turbo)
- Configurações de temperatura e tokens
- Edição de mensagem do sistema
- Configuração de memória
- Funcionalidade de teste do agente

### Visualização do Fluxo
- Diagrama de fluxo de trabalho interativo
- Detalhes e descrições dos nós
- Estatísticas do fluxo
- Indicadores de status em tempo real

## Instalação

1. Instale as dependências:
```bash
npm install
```

2. Inicie o servidor de desenvolvimento:
```bash
npm start
```

3. Abra [http://localhost:3000](http://localhost:3000) para visualizar no navegador.

## Visão Geral da Automação N8N

A automação N8N subjacente inclui:

1. **Gatilho Webhook**: Recebe mensagens da Evolution API
2. **Processamento de Dados**: Extrai dados de mensagem e informações do usuário
3. **Roteamento por Tipo de Mensagem**: Trata mensagens de texto e áudio de forma diferente
4. **Processamento de Áudio**: Converte áudio para texto usando Groq Whisper API
5. **Filtragem de Usuário**: Verifica se a mensagem é do bot ou se o usuário está bloqueado
6. **Processamento IA**: Usa OpenAI GPT-4 com prompt de sistema personalizado
7. **Gerenciamento de Memória**: Mantém contexto da conversa usando Redis
8. **Entrega de Resposta**: Envia respostas de volta através da Evolution API

## Serviços Utilizados

- **Evolution API**: Manipulação de mensagens WhatsApp
- **OpenAI GPT-4**: Processamento de conversação IA
- **Groq Whisper**: Transcrição de áudio
- **Redis**: Memória de conversa e bloqueio de usuários
- **N8N**: Orquestração de fluxo de trabalho

## Configuração

A automação está configurada para o Meraki Group, uma agência digital especializada em soluções de e-commerce. O agente IA atua como consultor comercial e qualificador de leads com conhecimento específico sobre:

- Desenvolvimento de e-commerce (R$ 1.200)
- Sites one-page (R$ 600)
- Sites multi-página e landing pages (R$ 800)
- Gerenciamento de tráfego pago (R$ 800/mês)
- Automação IA e chatbots
- Identidade visual e branding

## Scripts Disponíveis

- `npm start`: Executa o app em modo de desenvolvimento
- `npm build`: Constrói o app para produção
- `npm test`: Inicia o executor de testes
- `npm eject`: Ejeta do Create React App

## Suporte a Navegadores

Este projeto suporta todos os navegadores modernos com as seguintes versões mínimas:
- Chrome: Mais recente
- Firefox: Mais recente
- Safari: Mais recente
- Edge: Mais recente