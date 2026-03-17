FROM node:18 as build

WORKDIR /app
COPY . .

RUN --mount=type=cache,target=/root/.yarn YARN_CACHE_FOLDER=/root/.yarn yarn install --frozen-lockfile
RUN yarn build

FROM --platform=linux/amd64 node:18-alpine
COPY --from=build /app/dist dist

CMD ["node", "dist"]
