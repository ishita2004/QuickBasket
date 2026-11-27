FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/genai-media-service/package.json apps/genai-media-service/package.json
COPY apps/catalog-service/package.json apps/catalog-service/package.json
COPY packages/contracts packages/contracts
RUN npm ci
COPY apps/genai-media-service apps/genai-media-service
RUN npm run build -w @zepto/genai-media-service
RUN npm prune --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/genai-media-service/dist ./apps/genai-media-service/dist
COPY apps/genai-media-service/package.json apps/genai-media-service/package.json
COPY packages/contracts packages/contracts
EXPOSE 8083
CMD ["node", "apps/genai-media-service/dist/apps/genai-media-service/src/index.js"]
