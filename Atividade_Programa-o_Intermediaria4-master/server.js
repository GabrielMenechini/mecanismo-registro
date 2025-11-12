const express = require("express");
const app = express();
const port = 3000;
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("./models/userModel");

const JWT_SECRET = "your-secret-key"; // In production, use environment variable

app.use(cors());
app.use(express.json()); 
const createUploadDirectory = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Diretório ${dir} criado automaticamente.`);
  }
};

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "image/jpeg" || file.mimetype === "image/png") {
    cb(null, true);
  } else {
    cb(
      new Error("Tipo de arquivo inválido. Apenas JPG e PNG são permitidos."),
      false
    );
  }
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDiretorio = "uploads/";
    createUploadDirectory(uploadDiretorio);
    cb(null, uploadDiretorio);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 10,
  },
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend.html"));
});

app.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "Todos os campos são obrigatórios." });
  }

  const existingUser = userModel.findByUsername(username);
  if (existingUser) {
    return res.status(400).json({ message: "Usuário já existe." });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = {
      id: Date.now().toString(),
      username,
      email,
      passwordHash
    };
    userModel.addUser(newUser);
    res.status(201).json({ message: "Usuário cadastrado com sucesso!" });
  } catch (error) {
    res.status(500).json({ message: "Erro interno do servidor." });
  }
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username e password são obrigatórios." });
  }

  const user = userModel.findByUsername(username);
  if (!user) {
    return res.status(401).json({ message: "Credenciais inválidas." });
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return res.status(401).json({ message: "Credenciais inválidas." });
  }

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ message: "Login bem-sucedido!", token });
});

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: "Token não fornecido." });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Token inválido." });
    }
    req.user = user;
    next();
  });
};

app.post("/upload", authenticateToken, (req, res) => {
  upload.array("meusArquivos", 10)(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({ message: "Too many files" });
      }
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          message: `Arquivo muito grande. O limite é ${
            MAX_FILE_SIZE / 1024 / 1024
          }MB.`,
        });
      }
      return res
        .status(400)
        .json({ message: `Erro do Multer: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Nenhum arquivo enviado." });
    }

    res.status(200).json({
      message: `${req.files.length} arquivos enviados com sucesso!`,
      fileCount: req.files.length,
    });
  });
});

app.get("/", (req, res) => {
  res.send("Servidor de upload funcionando");
});

app.get("/users", (req, res) => {
  const allUsers = userModel.getAllUsers();
  res.json(allUsers);
});

app.listen(port, () => {
  console.log(`Servidor esta rodando na porta: ${port}`);
});
