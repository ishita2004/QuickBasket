FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/catalog-service/package.json apps/catalog-service/package.json
COPY apps/genai-media-service/package.json apps/genai-media-service/package.json
COPY packages/contracts packages/contracts
RUN npm ci --omit=dev
COPY apps/demo-server apps/demo-server

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/demo-server ./apps/demo-server
EXPOSE 8080
CMD ["node", "apps/demo-server/server.mjs"]
