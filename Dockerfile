FROM node:20-alpine3.22 AS deps

WORKDIR /app
COPY package*.json ./
RUN npm install

FROM node:20-alpine3.22 as builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine3.22 as runner
WORKDIR /app
COPY package*.json ./
RUN npm install --prod

COPY --from=builder /app/dist ./dist

# RUN adduser --disable-password pokeuser
# RUN chown -R pokeuser:pokeuser /var/www/pokedex

# USER pokeuser


# EXPOSE 3000

CMD ["node", "dist/main"]
