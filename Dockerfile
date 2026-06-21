# ===== Etapa 1: build con Node =====
FROM node:20-alpine AS build

WORKDIR /app

# Instalar dependencias (aprovecha cache)
COPY package*.json ./
RUN npm install

# Copiar codigo y construir
COPY . .

# La URL de la API se inyecta en el build (Vite la "quema" en el dist)
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ===== Etapa 2: servir con nginx =====
FROM nginx:alpine

# Reemplazar la config por defecto con la nuestra (SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar SOLO el resultado del build
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]