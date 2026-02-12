### Stack Technologique

**Backend:**
- Spring Boot 3.4.4
- Spring WebSocket + STOMP
- Spring Security + JWT
- Spring Data JPA
- PostgreSQL

**Frontend:**
- Angular 17.3.0
- STOMP.js + SockJS
- RxJS
- TypeScript

---

## ✅ Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- **Java 17+** → [Télécharger](https://www.oracle.com/java/technologies/downloads/)
- **Node.js 18+** (inclut npm) → [Télécharger](https://nodejs.org/)
- **PostgreSQL 14+** → [Télécharger](https://www.postgresql.org/download/)

---

## 🚀 Installation

### 1️⃣ Configuration de la Base de Données

#### Créer la base de données

```bash
# Ouvrir psql avec l'utilisateur postgres
psql -U postgres

# Dans psql:
CREATE DATABASE chatpoc;
```

#### Charger le schéma et les données

```bash
# Depuis le répertoire POC
psql -U postgres -d chatpoc -f database.sql
```

Cela crée les tables `users`, `conversations`, et `conversation_messages` avec les index nécessaires.

### 2️⃣ Setup Backend

```bash
# Aller au dossier backend
cd backend

# Installer les dépendances Maven
mvn clean install

# Ou vérifier l'installation (télécharge les dépendances)
mvn dependency:resolve
```

### 3️⃣ Setup Frontend

```bash
# Aller au dossier frontend
cd ../frontend

# Installer les dépendances Node
npm install
```

---

## ⚙️ Configuration

### Backend Configuration

Fichier: `backend/src/main/resources/application.properties`

```properties
spring.application.name=ChatPOC

# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/chatpoc
spring.datasource.username=postgres
spring.datasource.password=root

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# Frontend URL (CORS)
front.url=http://localhost:4200

# JWT Secret Key (256+ bits)
jwt.key=YourSuperSecretKeyForJWTSigningMustBeAtLeast256BitsLongSoHereItIs123456789
```

**⚠️ À modifier :**
- `spring.datasource.password` → Remplacer "root" par votre password PostgreSQL
- `front.url` → Adapter si votre frontend n'est pas en localhost:4200
- `jwt.key` → Générer une clé secrète sécurisée pour la production

### Frontend Configuration

Fichier: `frontend/proxy.config.json`

```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  },
  "/ws": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true,
    "ws": true,
    "logLevel": "debug"
  }
}
```

**Note:** Le proxy redirige automatiquement les appels API et WebSocket vers le backend.

---

## ▶️ Lancement

### Lancer le Backend

```bash
cd backend

mvn spring-boot:run
```

### Lancer le Frontend

```bash
cd frontend

# Lancer le serveur de développement
npm start
```
---

## 🔌 Ports & URLs

| Service | Port | URL | Note |
|---------|------|-----|------|
| **Frontend** | 4200 | http://localhost:4200 | Angular dev server |
| **Backend API** | 8080 | http://localhost:8080/api | REST endpoints |
| **WebSocket** | 8080 | ws://localhost:8080/ws | STOMP endpoint |
| **PostgreSQL** | 5432 | localhost:5432 | Base de données |

---

## 👤 Comptes de Test

### Agent Support (pré-créé au lancement du server)
```
Email: agent@ycyw.com
Password: support123
Role: SUPPORT
```

### Créer un compte Client
1. Aller à http://localhost:4200/register
2. Remplir le formulaire d'inscription
3. Se connecter avec les identifiants créés

---