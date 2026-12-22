# Namastey — Microservices & Multi-App Architecture

All applications and backend services are organized into independent folders:

| Folder | Role | Stack |
|---|---|---|
| `backend-java/` | Primary API Service (port `5001`) | Java 17, Spring Boot 3.3.5, MongoDB Atlas, Cloudinary, JWT |
| `backend/` | Legacy Node.js API Service (port `5001`) | Node.js, Express, Mongoose *(can be removed after Java verification)* |
| `mobile/` | Customer Mobile App | Expo (React Native) |
| `artist-mobile/` | Artist Studio Mobile App | Expo (React Native) |
| `website/` | Public Marketing & Web App | Vite, React, TypeScript, Tailwind CSS |
| `admin/` | Admin Dashboard Frontend | Reserved for Admin Portal |

## Quick Start

### Java Backend (`backend-java/`)
```powershell
cd backend-java
mvn spring-boot:run
```

### Customer Mobile (`mobile/`)
```powershell
cd mobile
npx expo start -c
```

### Artist Mobile (`artist-mobile/`)
```powershell
cd artist-mobile
npx expo start -c
```

### Website (`website/`)
```powershell
cd website
npm install
npm run dev
```

