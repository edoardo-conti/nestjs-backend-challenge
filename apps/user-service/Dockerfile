FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json nest-cli.json tsconfig.json ./
RUN npm ci
COPY apps ./apps
COPY libs ./libs
RUN npx nest build user-service

FROM node:20-alpine
RUN apk add --no-cache netcat-openbsd
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
CMD ["node", "dist/apps/user-service/main"]
