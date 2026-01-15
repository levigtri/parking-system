# Parking System - Sistema de Gestão de Estacionamento

Sistema desktop completo para gestão de estacionamento desenvolvido com **Electron + React + TypeScript** (frontend) e **Spring Boot** (backend), utilizando **PostgreSQL** como banco de dados.

## Tecnologias

### Frontend

- **Electron.js** - Framework para aplicações desktop multiplataforma
- **React 18** - Biblioteca para construção de interfaces
- **TypeScript** - Tipagem estática
- **Vite** - Build tool moderno e rápido
- **TailwindCSS** - Framework CSS utilitário
- **Shadcn/ui** - Componentes UI de alta qualidade reutilizáveis
- **Axios** - Cliente HTTP para comunicação com API
- **React Query** - Gerenciamento de estado e cache de dados

### Backend

- **Java 17** - Linguagem de programação
- **Spring Boot 3.3.5** - Framework Java de alta performance
- **Spring Security** - Segurança e autenticação com JWT
- **Spring Data JPA** - Persistência de dados com ORM
- **PostgreSQL 17** - Banco de dados relacional robusto

## Funcionalidades Principais

| Módulo                        | Descrição                                                      |
| ----------------------------- | -------------------------------------------------------------- |
| **Dashboard**                 | Visão geral do sistema com estatísticas em tempo real          |
| **Entrada/Saída**             | Registro de entrada e saída de veículos com cálculo automático |
| **Visualização de Vagas**     | Status das vagas em tempo real com mapa visual                 |
| **Relatórios**                | Relatórios diários, mensais e históricos com gráficos          |
| **Logs/Auditoria**            | Rastreamento completo de todas as ações do sistema             |
| **Configurações**             | Gerenciamento de preços, vagas e parâmetros do sistema         |
| **Gerenciamento de Usuários** | Controle de acesso (Admin/Operador) com autenticação JWT       |
| **Autenticação**              | Sistema seguro com tokens JWT e Spring Security                |

## Arquitetura e Padrões de Projeto

### Camadas Implementadas

- **Domain Layer** - Entidades JPA, repositórios, padrões de projeto
- **Application Layer** - Controllers REST, DTOs, serviços de negócio
- **Infrastructure Layer** - Configurações Spring, segurança JWT, persistência

### Padrões de Projeto Implementados

| Padrão               | Uso                                                         | Localização                |
| -------------------- | ----------------------------------------------------------- | -------------------------- |
| **State Pattern**    | Gerenciamento de estados do veículo (Parked/Exited)         | `domain/pattern/state/`    |
| **Strategy Pattern** | Estratégias de cálculo de preço (Daily, Overnight, Regular) | `domain/pattern/strategy/` |
| **Factory Pattern**  | Criação de objetos (Vehicle, Slot, PricingStrategy)         | `domain/pattern/factory/`  |
| **Facade Pattern**   | Simplificação de operações complexas                        | `domain/pattern/facade/`   |
| **Template Method**  | Processo padronizado de geração de relatórios               | `domain/pattern/template/` |

## Pré-requisitos

| Requisito        | Versão       | Verificação      |
| ---------------- | ------------ | ---------------- |
| **Java**         | 17+          | `java -version`  |
| **Maven**        | 3.6+         | `mvn -version`   |
| **PostgreSQL**   | 12+          | `psql --version` |
| **Node.js**      | 18+          | `node --version` |
| **npm/yarn/bun** | Versão atual | `npm --version`  |

> **Nota**: Este projeto foi desenvolvido usando npm. Yarn e Bun também são compatíveis.

## Como Executar

### 1. Configurar PostgreSQL

```bash
# Conectar ao PostgreSQL
psql -U postgres

# Criar banco de dados (dentro do psql)
CREATE DATABASE parking_system;
\q

# Ou diretamente na linha de comando
createdb -U postgres parking_system
```

### 2. Configurar Backend

```bash
cd backend

# Atualizar arquivo de configuração (se necessário)
# Arquivo: src/main/resources/application.yml
# Verificar credenciais PostgreSQL

# Compilar o projeto com limpeza completa
mvn clean install -DskipTests

# Executar a aplicação
# Opção 1: Usando JAR compilado (RECOMENDADO)
java -jar target/parking-system-1.0.0.jar

# Opção 2: Usando Maven
mvn spring-boot:run
```

> O backend estará disponível em `http://localhost:8081` (configurado em `application.yml`)

### 3. Configurar Frontend

```bash
cd frontend

# Instalar dependências
npm install
# Ou com yarn/bun
yarn install
# ou
bun install

# Executar em modo desenvolvimento com Electron
npm run electron:dev

# Para compilar para produção
npm run electron:build
```

> A aplicação Electron abrirá automaticamente quando o servidor Vite estiver pronto (porta 5173)

### Scripts Disponíveis (Frontend)

```bash
npm run dev              # Inicia servidor Vite em desenvolvimento
npm run electron:dev     # Inicia Electron com o Vite (desenvolvimento)
npm run electron:build   # Compila e faz build da aplicação Electron
npm run build            # Build otimizado para produção
npm run lint             # Valida código com ESLint
npm run preview          # Preview da build para produção
```

### Comandos Maven (Backend)

```bash
mvn clean install -DskipTests    # Limpa e compila o projeto (sem testes)
mvn spring-boot:run              # Executa a aplicação diretamente
mvn clean package -DskipTests    # Cria o JAR executável
mvn test                         # Executa os testes unitários
```

### Executando o JAR Compilado

```bash
cd backend
java -jar target/parking-system-1.0.0.jar
```

## Credenciais Padrão (Primeira Execução)

| Usuário  | Senha       | Função                     |
| -------- | ----------- | -------------------------- |
| admin    | admin123    | Administrador do sistema   |
| operador | operador123 | Operador de estacionamento |

IMPORTANTE: Alterar as credenciais padrão na primeira execução em ambiente de produção.

## Solução de Problemas

### Erro: ClassNotFoundException ao rodar com Maven

Se você receber erro `Could not find or load main class com.parkingsystem.ParkingSystemApplication`, execute:

```bash
cd backend
mvn clean install -DskipTests
java -jar target/parking-system-1.0.0.jar
```

### Banco de dados não conecta

Verifique se PostgreSQL está rodando e se as credenciais em `application.yml` estão corretas:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/parking_system
    username: postgres
    password: postgres
```

### Porta 8081 já está em uso

Altere a porta em `src/main/resources/application.yml`:

```yaml
server:
  port: 8080 # ou qualquer outra porta disponível
```

Este projeto foi desenvolvido para fins educacionais e deve ser usado apenas conforme autorizado.
