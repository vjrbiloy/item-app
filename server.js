const http = require('http');

const items = [
  { id: 1, name: 'Apple' },
  { id: 2, name: 'Banana' },
];

let nextId = 3;

function getItemsFromNodeServer(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(items));
}

function createItemFromNodeServer(req, res) {
  let body = '';
  
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    try {
      const { name } = JSON.parse(body);
      if (!name || typeof name !== 'string' || !name.trim()) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'name is required' }));
        return;
      }
      const newItem = { id: nextId++, name: name.trim() };
      items.push(newItem);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(newItem));
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid JSON' }));
    }
  });
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/items') {
    getItemsFromNodeServer(req, res);
    return;
  }

  if (req.method === 'POST' && req.url === '/items') {
    createItemFromNodeServer(req, res);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
