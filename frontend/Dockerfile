FROM node:20-alpine

WORKDIR /app

# Bağımlılıkları önce kopyala (Docker cache optimizasyonu)
COPY package.json package-lock.json ./
RUN npm ci

# Uygulama kodunu kopyala
COPY . .

EXPOSE 5173

CMD ["npx", "vite", "--host", "0.0.0.0"]
