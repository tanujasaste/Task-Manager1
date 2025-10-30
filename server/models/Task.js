// Task model schema (used manually with MongoDB native driver)

const getTasksCollection = (client) => {
  return client.db("taskmanager").collection("tasks");
};

module.exports = { getTasksCollection };
