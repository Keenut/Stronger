# L'image de l'application. Elle est construite par "docker compose up --build".
FROM node:22-slim

# openssl : demandé par Prisma, et sert à fabriquer le secret des sessions
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# D'abord les bibliothèques : Docker les garde en cache tant que package.json ne change pas
COPY package.json package-lock.json ./
RUN npm ci

# Ensuite notre code
COPY . .
RUN npx prisma generate && npm run build

EXPOSE 3000

# Au démarrage : 1. créer les tables, 2. remplir la base si elle est vide, 3. lancer le site.
# Le secret des sessions est tiré au hasard à chaque démarrage, sauf si JWT_SECRET est donné :
# il n'est donc jamais écrit dans le dépôt.
CMD npx prisma migrate deploy \
  && npx tsx prisma/demarrage.ts \
  && JWT_SECRET="${JWT_SECRET:-$(openssl rand -hex 32)}" npm start
