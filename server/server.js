const http = require('http');
const url = require('url');
const { connectDB, client } = require('./db/connect');
const admin = require('./firebase/admin');
const { handleTasksRoute } = require('./routes/taskRoutes');

const PORT = 5000;

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);

  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  // 🔐 Firebase Token Verification
  const token = req.headers.authorization?.split(' ')[1];
  try {
    if (!token) throw new Error('No token');

    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;

    // Route handler (GET/POST/PUT/DELETE)
    handleTasksRoute(req, res, parsedUrl, client, req.user.uid);
  } catch (err) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unauthorized', message: err.message }));
  }
});

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
});
