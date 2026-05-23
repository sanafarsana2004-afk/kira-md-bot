FROM node:20-slim

RUN apt-get update && apt-get install -y \
    ffmpeg \
    wget \
    && wget https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -O /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp \
    && apt-get clean

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN mkdir -p temp kira_auth

CMD ["node", "main.js"]