FROM node:20-alpine

WORKDIR /app

# Install dependencies first (cache layer)
COPY package*.json ./
RUN npm install --omit=dev

COPY . .

# Create logs directory
RUN mkdir -p logs

EXPOSE 5000

ENV NODE_ENV=production

CMD ["node", "server.js"]
