import { Express } from 'express';
import fs from 'fs';
import path from 'path';
import { registerRoute } from '../utils/routeRegistry';

const routesPath = path.join(__dirname, '..', 'routes');

export const loadRoutes = (app: Express) => {
  const files = fs.readdirSync(routesPath);

  files.forEach((file) => {
    if (!file.endsWith('.ts') && !file.endsWith('.js')) return;

    const route = require(path.join(routesPath, file));
    const router = route.default;

    if (typeof router !== 'function' || !router.stack) return;

    // Mount the route with '/api' prefix
    const routePath = '/api';
    app.use(routePath, router);

    // Register all methods and paths from the route file
    router.stack.forEach((layer: any) => {
      if (layer.route && layer.route.path && layer.route.methods) {
        const fullPath = `${routePath}${layer.route.path}`.replace(/\/+/g, '/');
        Object.keys(layer.route.methods).forEach((method) => {
          registerRoute(fullPath, method.toUpperCase());
        });
      }
    });
  });
};
