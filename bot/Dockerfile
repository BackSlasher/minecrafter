FROM node
RUN mkdir /app
WORKDIR /app
COPY package.json package-lock.json .
RUN npm ci
COPY . .
CMD ["node", "index.js"]
