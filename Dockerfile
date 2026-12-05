# Build một lần, chạy được ở mọi môi trường: cấu hình nằm trong env.js sinh lúc khởi động.

FROM node:24.15.0-alpine AS build
WORKDIR /app
ENV CI=true
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM nginxinc/nginx-unprivileged:1.30.6-alpine
# Cấu hình lúc chạy; để trống thì ứng dụng dùng mặc định
ENV APP_NAME="" API_URL="" CSP_CONNECT_SRC=""
# User nginx (101) phải ghi được env.js
COPY --from=build --chown=101:101 /app/dist /usr/share/nginx/html
COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/env.js.template /etc/base-fe/env.js.template
COPY --chmod=755 docker/40-env-js.sh /docker-entrypoint.d/40-env-js.sh
EXPOSE 8080
