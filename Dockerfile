FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm test && npm run build
RUN tar -czf /tmp/exogenesis-source.tar.gz src public demos tests licenses *.md LICENSE *.js *.json *.html *.py Dockerfile *.yml nginx.conf && mv /tmp/exogenesis-source.tar.gz dist/
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
