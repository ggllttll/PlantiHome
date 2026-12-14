export function limpiarIp(ip?: string): string {
  if (!ip) return 'desconocida';
  if (ip === '::1') return '127.0.0.1';
  return ip.replace(/^::ffff:/, '');
}

export function detectarNavegador(userAgent?: string): string {
  if (!userAgent) return 'Desconocido';
  if (userAgent.includes('Edg/')) return 'Edge';
  if (userAgent.includes('OPR/') || userAgent.includes('Opera')) return 'Opera';
  if (userAgent.includes('Firefox/')) return 'Firefox';
  if (userAgent.includes('Chrome/')) return 'Chrome';
  if (userAgent.includes('Safari/')) return 'Safari';
  if (userAgent.includes('PostmanRuntime')) return 'Postman';
  return 'Otro';
}
