FROM mcr.microsoft.com/devcontainers/javascript-node:1-24-bookworm

USER root
ARG SUPABASE_VERSION=3.7.0
ARG VERCEL_VERSION=69.6.0
RUN apt-get update && apt-get install -y --no-install-recommends gh ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /opt/dev-tools \
    && npm install --prefix /opt/dev-tools "supabase@${SUPABASE_VERSION}" "vercel@${VERCEL_VERSION}" \
    && npm cache clean --force
ENV PATH="/opt/dev-tools/node_modules/.bin:${PATH}"
USER node
