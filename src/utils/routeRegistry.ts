// src/util/routeRegistry.ts

export type Method = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

const registeredRoutes = new Map<string, Set<Method>>();

export const registerRoute = (path: string, method: string) => {
  const normalizedMethod = method.toUpperCase() as Method;
  const methods = registeredRoutes.get(path) || new Set();
  methods.add(normalizedMethod);
  registeredRoutes.set(path, methods);
};

export const getAllowedMethodsForPath = (path: string): Method[] => {
  return Array.from(registeredRoutes.get(path) || []);
};

export const isKnownPath = (path: string): boolean => {
  return registeredRoutes.has(path);
};