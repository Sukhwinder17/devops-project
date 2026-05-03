const logger = (req, res, next) => {
  const start = Date.now();
  const { method, url, ip } = req;

  res.on('finish', () => {
    const duration = Date.now() - start;
    const { statusCode } = res;
    const color =
      statusCode >= 500 ? '\x1b[31m' :
      statusCode >= 400 ? '\x1b[33m' :
      statusCode >= 300 ? '\x1b[36m' :
      '\x1b[32m';
    console.log(`${color}[${new Date().toISOString()}] ${method} ${url} ${statusCode} ${duration}ms\x1b[0m`);
  });

  next();
};

module.exports = logger;
