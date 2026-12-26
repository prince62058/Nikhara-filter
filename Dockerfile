FROM node:22-alpine
WORKDIR /app
COPY package.json serve.mjs ./
COPY public ./public
RUN mkdir /messages && chown node:node /messages
ENV HOST=0.0.0.0 PORT=3000 MESSAGES=/messages
VOLUME /messages
EXPOSE 3000
USER node
CMD ["node", "serve.mjs"]
