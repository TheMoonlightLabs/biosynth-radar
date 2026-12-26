FROM node:22-alpine

WORKDIR /app
COPY package.json ./
COPY src ./src
COPY worker ./worker
COPY scripts ./scripts
COPY test ./test

RUN addgroup -S app && adduser -S app -G app && chown -R app:app /app
USER app

CMD ["npm", "test"]
