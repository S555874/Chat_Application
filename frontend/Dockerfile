# ===== Frontend Dockerfile =====
# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* .npmrc ./
RUN npm ci && npm cache clean --force

COPY . .

ARG REACT_APP_API_URL=/api
ARG REACT_APP_SOCKET_URL
ARG REACT_APP_APP_NAME=ChatterBox

ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV REACT_APP_SOCKET_URL=$REACT_APP_SOCKET_URL
ENV REACT_APP_APP_NAME=$REACT_APP_APP_NAME

RUN npm run build

# ===== Production Stage: Serve with Nginx =====
FROM nginx:alpine

# Remove default config
RUN rm /etc/nginx/conf.d/default.conf

# Custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built app
COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:80 || exit 1

CMD ["nginx", "-g", "daemon off;"]
