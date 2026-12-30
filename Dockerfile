# Static demo only: serves index.html, no backend, no data leaves the browser.
FROM nginx:alpine
COPY index.html kisansaathi-agent.html agent-engine.js /usr/share/nginx/html/
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
EXPOSE 80
