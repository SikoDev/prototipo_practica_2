// Configuración de PM2 para producción: pm2 start ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: 'prototipo',
      script: 'dist/server.js',
      cwd: __dirname, // así encuentra el .env de backend/
      env: { NODE_ENV: 'production' },
      max_memory_restart: '300M',
    },
  ],
};
