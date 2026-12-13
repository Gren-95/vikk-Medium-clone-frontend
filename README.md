# Medium clone API

A RESTful API implementation inspired by Medium.com, built with Express.js and documented with Swagger/OpenAPI. The repository also contains a React frontend in `frontend/`.

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?logo=swagger&logoColor=black)

![Article page with title, author, tags and text](docs/screenshots/article.png)

## Screenshots

![Home page listing published articles](docs/screenshots/home.png)
*Home page with the latest articles. Cover photos come from a placeholder image service.*

![Create article form with title, content, image URL and tags](docs/screenshots/create-article.png)
*Writing a new article with tags.*

![Swagger UI listing the users and articles endpoints](docs/screenshots/api-docs.png)
*API documentation served by the backend at `/api-docs`.*

## Features

- User management (profiles, authentication)
- Article creation and management
- API documentation with Swagger UI
- JWT-based authentication

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Docker & Docker Compose
- Swagger/OpenAPI 3.0
- JSON Web Tokens (JWT)

## Prerequisites

- Docker and Docker Compose installed
- Node.js (v14 or higher)
- npm

## Environment Setup

1. **Create Environment File:**
   Copy the example environment file and configure it:
   ```bash
   cp .env.example .env
   ```
   
   The `.env` file should contain:
   ```
   PORT=9999
   MONGODB_URI=mongodb://localhost:27017/medium-clone
   JWT_SECRET=your-jwt-secret-key
   ME_CONFIG_BASICAUTH_USERNAME=admin
   ME_CONFIG_BASICAUTH_PASSWORD=pass
   ```

## Getting Started

1. **Start MongoDB and Mongo Express:**
   ```bash
   docker-compose up -d
   ```
   This will start:
   - MongoDB on port 27017
   - Mongo Express (MongoDB admin interface) on port 8081

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Start the Application:**
   ```bash
   npm start
   ```
   The server will start on the port specified in your .env file (default: 9999)

4. **Access the Services:**
   - API Documentation (Swagger UI): http://localhost:9999/api-docs
   - MongoDB Admin Interface: http://localhost:8081

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server starts on http://localhost:3000 (see `frontend/vite.config.js`). The frontend talks to the API at http://localhost:9999 (set in `frontend/src/services/api.js`), and the API only accepts requests from http://localhost:3000 and http://localhost:5173.

Note: `docker-compose.yml` starts MongoDB with the root user from your `.env` file. When the API runs on the host, `MONGODB_URI` must therefore include those credentials, for example `mongodb://<user>:<password>@localhost:27017/medium-clone?authSource=admin`.
