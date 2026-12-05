#!/bin/sh
# Sinh env.js từ biến môi trường. Image nginx chạy mọi script trong /docker-entrypoint.d/.
set -eu

TEMPLATE="${ENV_JS_TEMPLATE:-/etc/base-fe/env.js.template}"
OUTPUT="${ENV_JS_OUTPUT:-/usr/share/nginx/html/env.js}"

# Giá trị nằm trong chuỗi JavaScript: bỏ xuống dòng, escape dấu \ và "
escape() {
  printf '%s' "$1" | tr -d '\r\n' | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g'
}

APP_NAME="$(escape "${APP_NAME:-}")"
API_URL="$(escape "${API_URL:-}")"
export APP_NAME API_URL

# Chỉ thay đúng các biến này, không đụng tới ký tự $ khác
envsubst '${APP_NAME} ${API_URL}' <"$TEMPLATE" >"$OUTPUT"
