// server.js
const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Caminho do arquivo de dados
const FILE_PATH = './data/presentes.json';

// Rota para carregar os presentes
app.get('/presentes', (req, res) => {
  fs.readFile(FILE_PATH, 'utf8', (err, data) => {
    if (err) return res.status(500).send('Erro ao ler os presentes');
    res.send(JSON.parse(data));
  });
});

// Rota para reservar um presente
app.post('/reservar', (req, res) => {
  const { nome, itemId } = req.body;

  fs.readFile(FILE_PATH, 'utf8', (err, data) => {
    if (err) return res.status(500).send('Erro ao ler os presentes');

    const lista = JSON.parse(data);
    const item = lista.find(p => p.id === itemId);
    if (!item) return res.status(404).send('Item não encontrado');
    if (item.reservado) return res.status(400).send('Já reservado');

    item.reservado = true;
    item.quemReservou = nome;

    fs.writeFile(FILE_PATH, JSON.stringify(lista, null, 2), err => {
      if (err) return res.status(500).send('Erro ao salvar');
      res.send({ success: true });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
