FROM node:20-alpine
WORKDIR /app
COPY lib.js server.js ./
ENV DATA_DIR=/data PORT=8788
VOLUME ["/data"]
EXPOSE 8788
CMD ["node", "server.js"]
