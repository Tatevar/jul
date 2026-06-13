const fs = require('fs');
const http = require('http');
const path = require('path');
const { defineConfig } = require('cypress');

const appRoot = path.join(__dirname, 'app');
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

let server;
let serverUrl;

function resolveAssetPath(requestUrl) {
  const url = new URL(requestUrl, 'http://127.0.0.1');
  const pathname = decodeURIComponent(url.pathname);
  const assetPath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.normalize(path.join(appRoot, assetPath));
  const relativePath = path.relative(appRoot, filePath);

  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    return null;
  }

  return filePath;
}

function startStaticServer() {
  if (serverUrl && server?.listening) {
    return Promise.resolve(serverUrl);
  }

  return new Promise((resolve, reject) => {
    server = http.createServer((request, response) => {
      if (!['GET', 'HEAD'].includes(request.method)) {
        response.writeHead(405, { Allow: 'GET, HEAD' });
        response.end('Method not allowed');
        return;
      }

      const filePath = resolveAssetPath(request.url);

      if (!filePath) {
        response.writeHead(403);
        response.end('Forbidden');
        return;
      }

      fs.stat(filePath, (statError, stat) => {
        if (statError || !stat.isFile()) {
          response.writeHead(404);
          response.end('Not found');
          return;
        }

        const extension = path.extname(filePath).toLowerCase();
        response.writeHead(200, {
          'Content-Type': mimeTypes[extension] || 'application/octet-stream',
        });

        if (request.method === 'HEAD') {
          response.end();
          return;
        }

        fs.createReadStream(filePath).pipe(response);
      });
    });

    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      serverUrl = `http://127.0.0.1:${port}`;
      resolve(serverUrl);
    });
  });
}

function closeStaticServer() {
  if (!server?.listening) {
    return null;
  }

  return new Promise((resolve) => {
    server.close(() => {
      server = null;
      serverUrl = null;
      resolve();
    });
  });
}

module.exports = defineConfig({
  e2e: {
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    async setupNodeEvents(on, config) {
      config.baseUrl = await startStaticServer();
      on('after:run', closeStaticServer);
      return config;
    },
  },
});
