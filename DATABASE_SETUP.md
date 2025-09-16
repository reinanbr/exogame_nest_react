# 🗄️ Configuração do Banco de Dados PostgreSQL

## Instalação do PostgreSQL

### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

### CentOS/RHEL/Fedora:
```bash
sudo dnf install postgresql postgresql-server postgresql-contrib
sudo postgresql-setup --initdb
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### macOS (usando Homebrew):
```bash
brew install postgresql
brew services start postgresql
```

### Windows:
Baixe e instale o PostgreSQL do site oficial: https://www.postgresql.org/download/windows/

## Configuração Inicial

### 1. Acessar o PostgreSQL como superusuário:
```bash
sudo -u postgres psql
```

### 2. Criar o banco de dados e usuário:
```sql
-- Criar o banco de dados
CREATE DATABASE astroquiz;

-- Criar o usuário
CREATE USER astroquiz_user WITH PASSWORD 'astroquiz_password';

-- Conceder privilégios
GRANT ALL PRIVILEGES ON DATABASE astroquiz TO astroquiz_user;

-- Sair do psql
\q
```

### 3. Configurar autenticação (se necessário):

Edite o arquivo `pg_hba.conf` (localização varia por sistema):
- Ubuntu: `/etc/postgresql/[version]/main/pg_hba.conf`
- CentOS: `/var/lib/pgsql/data/pg_hba.conf`

Adicione/modifique a linha:
```
local   astroquiz       astroquiz_user                          md5
host    astroquiz       astroquiz_user  127.0.0.1/32           md5
host    astroquiz       astroquiz_user  ::1/128                md5
```

### 4. Reiniciar o PostgreSQL:
```bash
sudo systemctl restart postgresql
```

### 5. Testar a conexão:
```bash
psql -h localhost -U astroquiz_user -d astroquiz
```

## Alternativa: Configurar com usuário personalizado

Se você quiser usar suas próprias credenciais, edite o arquivo `.env` no backend:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=seu_usuario
DATABASE_PASSWORD=sua_senha
DATABASE_NAME=seu_banco
JWT_SECRET=sua_chave_secreta_jwt_muito_segura_aqui_123456789
PORT=3001
NODE_ENV=development
```

## Verificação

Para verificar se tudo está funcionando:

1. O PostgreSQL deve estar rodando:
```bash
sudo systemctl status postgresql
```

2. Você deve conseguir se conectar:
```bash
psql -h localhost -U astroquiz_user -d astroquiz
```

3. O backend deve iniciar sem erros:
```bash
cd backend
npm run start:dev
```

Se você ver a mensagem "🚀 Backend executando na porta 3001", está tudo funcionando! 🎉
