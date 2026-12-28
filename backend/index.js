
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/productos', (req, res) => res.json([]));

app.listen(3000, () => console.log('API en http://localhost:3000'));
