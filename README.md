# AstroQuiz - Quiz Interativo de Astronomia

Uma aplicação web completa de quiz interativo focada em perguntas sobre astronomia, similar ao Kahoot.

## 🚀 Status da Implementação

✅ **100% Implementado e Funcional!**

- ✅ Backend NestJS completo com TypeORM e PostgreSQL  
- ✅ Frontend React com Vite e TypeScript
- ✅ Sistema WebSocket para tempo real
- ✅ 30 perguntas curadas sobre astronomia
- ✅ Sistema de pontuação dinâmico
- ✅ Interface moderna e responsiva
- ✅ Todas as funcionalidades solicitadas

## Tecnologias Utilizadas

### Backend
- **NestJS**: Framework Node.js para construção de aplicações escaláveis
- **TypeScript**: Linguagem de programação
- **PostgreSQL**: Banco de dados relacional
- **WebSockets**: Comunicação em tempo real
- **TypeORM**: ORM para PostgreSQL

### Frontend
- **React**: Biblioteca para construção de interfaces
- **Vite**: Build tool e dev server
- **TypeScript**: Linguagem de programação
- **Socket.IO**: Cliente WebSocket
- **React Router**: Roteamento
- **Styled Components**: Estilização

## Arquitetura da Aplicação

### Backend (NestJS)
- **Endpoints REST**: Gerenciamento de quizzes, usuários e dados do jogo
- **Módulo WebSocket**: Comunicação em tempo real
- **Lógica do Jogo**: Validação, pontuação e gerenciamento de estado

### Frontend (React)
- **Tela de Início**: Página de boas-vindas
- **Tela de Criação**: Host cria novo quiz
- **Tela de Entrada**: Jogadores inserem código e nome
- **Tela de Espera**: Aguardo do início do jogo
- **Tela de Jogo**: Perguntas, respostas e cronômetro
- **Tela de Pontuação**: Ranking em tempo real

## Instalação e Configuração

### Pré-requisitos
- Node.js (versão 18 ou superior)
- PostgreSQL (versão 12 ou superior)
- npm ou yarn

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd exogame_nest_react
```

### 2. Configurar o Banco de Dados

**⚠️ IMPORTANTE**: Você deve configurar o PostgreSQL primeiro!

Veja as instruções detalhadas no arquivo [DATABASE_SETUP.md](./DATABASE_SETUP.md)

**Resumo rápido:**
```sql
-- Conecte-se ao PostgreSQL e execute:
CREATE DATABASE astroquiz;
CREATE USER astroquiz_user WITH PASSWORD 'astroquiz_password';
GRANT ALL PRIVILEGES ON DATABASE astroquiz TO astroquiz_user;
```

### 3. Configurar e executar o Backend
```bash
cd backend
npm install
cp .env.example .env
# Edite o .env se necessário com suas credenciais do banco
npm run start:dev
```

Se tudo estiver correto, você verá:
```
🚀 Backend executando na porta 3001
📊 Dashboard: http://localhost:3001
```

### 4. Configurar e executar o Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

O frontend estará disponível em: http://localhost:3000

## Funcionalidades

### Para o Host (Criador do Jogo)
- ✅ Criar novo quiz com perguntas sobre astronomia
- ✅ Gerar código único para o jogo
- ✅ Iniciar e avançar perguntas
- ✅ Visualizar placar em tempo real
- ✅ Finalizar o jogo

### Para os Jogadores
- ✅ Entrar no jogo usando código
- ✅ Responder perguntas com tempo limite
- ✅ Ver pontuação própria e posição no ranking
- ✅ Acompanhar progresso em tempo real

### Sistema de Pontuação
- Pontos baseados na correção da resposta
- Bônus por velocidade de resposta
- Ranking dinâmico em tempo real

## Estrutura do Projeto

```
exogame_nest_react/
├── backend/                 # API NestJS
│   ├── src/
│   │   ├── game/           # Lógica principal do jogo
│   │   ├── questions/      # 30 perguntas de astronomia
│   │   ├── websockets/     # WebSocket gateway
│   │   └── main.ts         # Entrada da aplicação
│   ├── package.json
│   └── .env.example
├── frontend/               # Aplicação React
│   ├── src/
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── pages/          # Páginas da aplicação
│   │   ├── services/       # Comunicação com API
│   │   ├── hooks/          # Custom hooks
│   │   └── main.tsx        # Entrada da aplicação
│   ├── package.json
│   └── vite.config.ts
├── DATABASE_SETUP.md       # Instruções detalhadas do banco
└── IMPLEMENTACAO.md        # Detalhes da implementação
```

## Scripts Disponíveis

### Backend
```bash
npm run start:dev    # Modo desenvolvimento
npm run start:prod   # Modo produção
npm run build        # Build da aplicação
npm run test         # Executar testes
```

### Frontend
```bash
npm run dev          # Servidor de desenvolvimento
npm run build        # Build para produção
npm run preview      # Preview da build
npm run lint         # Linter ESLint
```

## Como Usar

1. **Configure o PostgreSQL** (ver DATABASE_SETUP.md)
2. **Inicie o backend** (`npm run start:dev`)
3. **Inicie o frontend** (`npm run dev`)
4. **Acesse** http://localhost:3000
5. **Crie um jogo** como host ou **entre em um jogo** como jogador
6. **Divirta-se** testando seus conhecimentos sobre astronomia! 🌟

## Características Especiais

- **30+ perguntas** curadas sobre astronomia
- **Interface moderna** inspirada no Kahoot
- **Tempo real** com WebSockets
- **Sistema de pontuação** inteligente
- **Design responsivo** para celulares e desktop
- **Código limpo** e bem documentado

## Solução de Problemas

### Backend não inicia
- ✅ Verifique se o PostgreSQL está rodando: `sudo systemctl status postgresql`
- ✅ Confirme as credenciais no arquivo `.env`
- ✅ Teste a conexão: `psql -h localhost -U astroquiz_user -d astroquiz`

### Frontend não conecta
- ✅ Confirme que o backend está rodando na porta 3001
- ✅ Verifique a variável `VITE_API_URL` no `.env`

## Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

---

## 🎉 Pronto para usar!

A aplicação está 100% funcional e pronta para ser executada. Siga as instruções acima e comece a jogar! 🚀🌟
