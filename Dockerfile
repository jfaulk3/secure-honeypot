FROM node:18-slim
WORKDIR /app
COPY package*.json ./

ARG NODE_ENV=production
# This makes the variable available to your Node.js code too
ENV NODE_ENV=$NODE_ENV

RUN if [ "$NODE_ENV" = "development" ]; \
    then npm install; \
    else npm install --production; \
    fi

COPY . .

# 🛡️ SECURITY: Ensure the non-root user owns the files before switching
RUN chown -R node:node /app

USER node
EXPOSE 3000
CMD ["npm", "start"]
