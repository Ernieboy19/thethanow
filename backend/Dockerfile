FROM node:20-alpine
WORKDIR /app

# Copy package files and install production dependencies
COPY package.json .
COPY package-lock.json .
RUN npm ci --production

# Copy application source code
COPY . .

EXPOSE 5000
CMD ["node", "src/server.js"]
