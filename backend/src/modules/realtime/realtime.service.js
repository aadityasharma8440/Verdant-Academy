/**
 * In-memory Server-Sent Events (SSE) hub for real-time notifications and classroom Q&A.
 */
const userClients = new Map();
const courseClients = new Map();

function addToMap(map, key, res) {
  if (!key) return;
  const strKey = String(key);
  if (!map.has(strKey)) {
    map.set(strKey, new Set());
  }
  map.get(strKey).add(res);
}

function removeFromMap(map, key, res) {
  if (!key) return;
  const strKey = String(key);
  const set = map.get(strKey);
  if (!set) return;
  set.delete(res);
  if (set.size === 0) {
    map.delete(strKey);
  }
}

function writeSseEvent(res, eventName, payload) {
  try {
    res.write(`event: ${eventName}\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  } catch {
    // Ignore broken pipe; close listener handles cleanup
  }
}

function subscribeClient(req, res, { userId, courseId = "" }) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }

  addToMap(userClients, userId, res);
  if (courseId) {
    addToMap(courseClients, courseId, res);
  }

  writeSseEvent(res, "connected", {
    userId: String(userId),
    courseId: courseId || null,
    timestamp: new Date().toISOString(),
  });

  const heartbeat = setInterval(() => {
    try {
      res.write(": heartbeat\n\n");
    } catch {
      clearInterval(heartbeat);
    }
  }, 25000);

  req.on("close", () => {
    clearInterval(heartbeat);
    removeFromMap(userClients, userId, res);
    if (courseId) {
      removeFromMap(courseClients, courseId, res);
    }
  });
}

function emitToUser(userId, eventName, payload) {
  const clients = userClients.get(String(userId));
  if (!clients || clients.size === 0) return;
  for (const res of clients) {
    writeSseEvent(res, eventName, payload);
  }
}

function emitToCourse(courseId, eventName, payload) {
  const clients = courseClients.get(String(courseId));
  if (!clients || clients.size === 0) return;
  for (const res of clients) {
    writeSseEvent(res, eventName, payload);
  }
}

module.exports = {
  subscribeClient,
  emitToUser,
  emitToCourse,
};
