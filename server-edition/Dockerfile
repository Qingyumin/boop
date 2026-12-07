FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY server.js ./
COPY src ./src
COPY public ./public
RUN mkdir -p /app/data
ENV NODE_ENV=production
ENV PORT=3680
EXPOSE 3680
HEALTHCHECK --interval=20s --timeout=3s CMD wget -qO- http://127.0.0.1:3680/api/health || exit 1
CMD ["node", "server.js"]
