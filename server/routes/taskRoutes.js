const { getTasksCollection } = require('../models/Task');
const { ObjectId } = require('mongodb');

const handleTasksRoute = async (req, res, parsedUrl, client, userId) => {
  const collection = getTasksCollection(client);
  const path = parsedUrl.pathname;
  const method = req.method;

  if (path === '/tasks' && method === 'GET') {
    const tasks = await collection.find({ userId }).toArray();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(tasks));
  }

  if (path === '/tasks' && method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', async () => {
      const data = JSON.parse(body);
      const task = {
        ...data,
        userId,
        completed: false,
        createdAt: new Date(),
      };
      const result = await collection.insertOne(task);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result));
    });
    return;
  }

  if (path.startsWith('/tasks/') && method === 'PUT') {
    const id = path.split('/')[2];
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', async () => {
      const updates = JSON.parse(body);
      await collection.updateOne(
        { _id: new ObjectId(id), userId },
        { $set: updates }
      );
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Updated' }));
    });
    return;
  }

  if (path.startsWith('/tasks/') && method === 'DELETE') {
    const id = path.split('/')[2];
    await collection.deleteOne({ _id: new ObjectId(id), userId });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Deleted' }));
    return;
  }

  // Fallback for unknown routes
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Route not found' }));
};

module.exports = { handleTasksRoute };
