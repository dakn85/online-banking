FROM node:22-alpine3.24 AS build
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
RUN npm ci
COPY src ./src
RUN npm run build

FROM node:22-alpine3.24
# Übergang (PK-69): Das Basisimage hinkt den Sicherheitsupdates von Alpine hinterher
# (openssl 3.5.9-r1, zlib 1.4-r0 fehlen noch). Entfernen, sobald node:22-alpine3.24 sie mitbringt.
RUN apk upgrade --no-cache
WORKDIR /app
# Commit des Arbeitsstands; GET /api/version nennt ihn (scripts/testumgebung.sh setzt ihn).
ARG VERSION=unbekannt
ENV NODE_ENV=production VERSION=$VERSION
COPY package.json package-lock.json ./
# npm und corepack braucht nur der Bau. Zur Laufzeit startet node allein; was npm mitbringt
# (tar, cross-spawn, brace-expansion …), meldet sonst jeder Scan als Schwachstelle im Image.
RUN npm ci --omit=dev && npm cache clean --force \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack
COPY --from=build /app/dist ./dist
COPY public ./public
# Schema und Ausgangsstand für Postgres (nur mit DATABASE_URL genutzt)
COPY db ./db
EXPOSE 8080
CMD ["node", "dist/main.js"]
