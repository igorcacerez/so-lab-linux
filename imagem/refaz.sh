#!/bin/bash
# Reconstroi a imagem do Linux e converte para o formato do v86 (site/img)
set -e
cd "$(dirname "$0")"
docker build --platform linux/386 -t novabyte-v86 . > build.log 2>&1
docker rm -f nbx >/dev/null 2>&1 || true
docker create --platform linux/386 --name nbx novabyte-v86 >/dev/null
docker export nbx > rootfs.tar
docker rm -f nbconv >/dev/null 2>&1 || true
MSYS_NO_PATHCONV=1 docker run --name nbconv -v "$(pwd -W):/w:ro" python:3.12-slim sh -c "pip -q install zstandard 2>/dev/null; mkdir -p /o/fs && cd /w && python conserta.py rootfs.tar /tmp/r.tar && python fs2json.py --zstd --out /o/fs.json /tmp/r.tar && python copy-to-sha256.py --zstd /tmp/r.tar /o/fs && cd /o && tar cf /o.tar fs fs.json"
docker cp nbconv:/o.tar img.tar && docker rm -f nbconv >/dev/null
rm -rf ../site/img/fs ../site/img/fs.json && mkdir -p ../site/img && tar xf img.tar -C ../site/img && rm img.tar
echo FEITO
