FROM node:18-slim
WORKDIR /app
COPY package*.json ./

# Define a variable that defaults to 'production'
ARG NODE_ENV=production

# Use that variable to decide what to install
RUN if [ "$NODE_ENV" = "development" ]; \
    then npm install; \
    else npm install --production; \
    fi

COPY . .
USER node
EXPOSE 3000
CMD ["npm", "start"]
