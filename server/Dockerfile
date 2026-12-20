# CampusConnect API (Node.js + Express)
FROM node:22-alpine

WORKDIR /app

# Install only production dependencies first, so this layer is cached.
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
EXPOSE 5050

CMD ["node", "server.js"]
