#!/usr/bin/env bash

PS4='> '
set -ex

docker buildx build -t dokku/back:latest -o type=docker,dest=- . | bzip2 | ssh root@159.223.214.44 "docker load"
ssh root@159.223.214.44 "dokku git:from-image back dokku/back:latest || true && dokku ps:rebuild back && dokku cleanup"