# syntax=docker/dockerfile:1

# Build : génère le site statique (next build -> out/)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Runtime : nginx avec sa config par défaut, qui sert simplement les fichiers statiques
FROM nginx:1.27-alpine
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
