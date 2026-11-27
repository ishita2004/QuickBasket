FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/catalog-service/package.json apps/catalog-service/package.json
COPY apps/genai-media-service/package.json apps/genai-media-service/package.json
COPY packages/contracts packages/contracts
RUN npm ci
COPY apps/catalog-service apps/catalog-service
RUN npm run build -w @zepto/catalog-service
RUN npm prune --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/catalog-service/dist ./apps/catalog-service/dist
COPY apps/catalog-service/package.json apps/catalog-service/package.json
COPY packages/contracts packages/contracts
EXPOSE 8081
CMD ["node", "apps/catalog-service/dist/apps/catalog-service/src/index.js"]
