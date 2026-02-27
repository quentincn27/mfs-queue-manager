import express from 'express';
import cors from 'cors';
import fs from 'fs';

const app = express();
app.use(cors());
app.use(express.json());

const FILE = './db.json';

// Lire les données
app.get('/api/queues', (req, res) => {
    if (!fs.existsSync(FILE)) return res.json({});
    const data = fs.readFileSync(FILE);
    res.json(JSON.parse(data));
});

// Sauvegarder les données
app.post('/api/queues', (req, res) => {
    fs.writeFileSync(FILE, JSON.stringify(req.body, null, 2));
    res.json({ status: 'ok' });
});

app.listen(3001, '0.0.0.0', () => {
    console.log('Le cerveau de la file d\'attente est prêt sur le port 3001');
});