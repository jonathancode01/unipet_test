//Backend (Node.js + Express)//

const express = require("express");
const axios = require("axios");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

// Conexão PostgreSQL
const pool = new Pool({
    _user: "postgres",
    get user() {
        return this._user;
    },
    set user(value) {
        this._user = value;
    },
  host: "localhost",
  database: "triagem_vet",
  password: "senha",
  port: 5432,
});

// Rota para receber sintomas do frontend
app.post("/triagem", async (req, res) => {
  try {
    const dados = req.body;

    // Enviar para API IA (FastAPI)
    const response = await axios.post("http://localhost:8000/classificar", dados);
    const prioridade = response.data.prioridade;

    // Salvar no banco
    await pool.query(
      "INSERT INTO triagens (dados, prioridade) VALUES ($1, $2)",
      [JSON.stringify(dados), prioridade]
    );

    res.json({ prioridade });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => console.log("🚀 Backend rodando na porta 3000"));
