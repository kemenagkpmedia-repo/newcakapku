import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import dotenv from "dotenv";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { extractRhkFromSkpText } from "./src/lib/skpParser";
// import tailwindcss from '@tailwindcss/vite';
// import react from '@vitejs/plugin-react';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "lancar_secret_key_123";

// Menggunakan SQLite untuk simulasi MySQL di environment preview ini
// Struktur tabel dan query dibuat sama persis dengan standar SQL
const db = new Database("lancar_simulated_mysql.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nip TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    birth_year INTEGER NOT NULL,
    department TEXT,
    satker_seksi TEXT
  );

  CREATE TABLE IF NOT EXISTS skps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    year INTEGER NOT NULL,
    status TEXT NOT NULL,
    rhk TEXT,
    reviewer_id INTEGER,
    review_note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    date DATETIME NOT NULL,
    skp_id INTEGER NOT NULL,
    ik_id TEXT NOT NULL,
    sk_id TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (skp_id) REFERENCES skps(id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL,
    is_read BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Seed default users if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
if (userCount.count === 0) {
  const salt = bcrypt.genSaltSync(10);
  
  const usersToSeed = [
    { nip: "123456789", pass: "kemenag@1990", name: "Administrator", role: "admin", year: 1990, dept: "Pusat", satker: "Pusat" },
    { nip: "19800101", pass: "kemenag@1980", name: "Kepala Kantor", role: "kepala kantor", year: 1980, dept: "Kemenag Kulon Progo", satker: "Kantor Kabupaten" },
    { nip: "19850101", pass: "kemenag@1985", name: "Kepala Satker", role: "kepala satker", year: 1985, dept: "Bimas Islam", satker: "Satker Bimas Islam" },
    { nip: "19900101", pass: "kemenag@1990", name: "Kepala Seksi", role: "kepala seksi", year: 1990, dept: "Bimas Islam", satker: "Seksi Kepenghuluan" },
    { nip: "19950101", pass: "kemenag@1995", name: "Pegawai Contoh", role: "pegawai", year: 1995, dept: "Bimas Islam", satker: "Seksi Kepenghuluan" }
  ];

  const insertUser = db.prepare("INSERT INTO users (nip, password, name, role, birth_year, department, satker_seksi) VALUES (?, ?, ?, ?, ?, ?, ?)");
  
  usersToSeed.forEach(u => {
    insertUser.run(u.nip, bcrypt.hashSync(u.pass, salt), u.name, u.role, u.year, u.dept, u.satker);
  });
  
  console.log("Database seeded with simulated MySQL data and roles.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' })); // Increased limit for PDF uploads

  // Middleware to verify JWT
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post("/api/login", (req, res) => {
    try {
      const { nip, password } = req.body;
      const user = db.prepare("SELECT * FROM users WHERE nip = ?").get(nip) as any;

      if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ message: "NIP atau Password salah" });
      }

      const token = jwt.sign({ id: user.id, nip: user.nip, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
      res.json({ token, user: { id: user.id, nip: user.nip, role: user.role, name: user.name, satker: user.satker_seksi } });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Terjadi kesalahan pada server database" });
    }
  });

  app.get("/api/me", authenticateToken, (req: any, res) => {
    try {
      const user = db.prepare("SELECT id, nip, name, role, birth_year, department, satker_seksi FROM users WHERE id = ?").get(req.user.id);
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Database error" });
    }
  });

  // SKP Routes
  app.get("/api/skps", authenticateToken, (req: any, res) => {
    try {
      let skps;
      if (['admin', 'kepala kantor', 'kepala satker', 'kepala seksi'].includes(req.user.role)) {
        skps = db.prepare("SELECT skps.*, users.name as user_name, users.satker_seksi FROM skps JOIN users ON skps.user_id = users.id ORDER BY created_at DESC").all();
      } else {
        skps = db.prepare("SELECT * FROM skps WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
      }
      res.json(skps.map((s: any) => ({ ...s, rhk: typeof s.rhk === 'string' ? JSON.parse(s.rhk) : s.rhk })));
    } catch (error) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.post("/api/skps", authenticateToken, (req: any, res) => {
    try {
      const { year, rhk } = req.body;
      const result = db.prepare("INSERT INTO skps (user_id, year, status, rhk) VALUES (?, ?, ?, ?)")
        .run(req.user.id, year, 'pending', JSON.stringify(rhk));
      res.json({ id: result.lastInsertRowid });
    } catch (error) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.patch("/api/skps/:id", authenticateToken, (req: any, res) => {
    try {
      const { status, review_note } = req.body;
      const skpId = req.params.id;
      
      db.prepare("UPDATE skps SET status = ?, review_note = ?, reviewer_id = ? WHERE id = ?")
        .run(status, review_note, req.user.id, skpId);
        
      // Create notification for the user
      const skp = db.prepare("SELECT user_id FROM skps WHERE id = ?").get(skpId) as any;
      if (skp) {
        let title = "";
        let message = "";
        let type = "info";
        
        if (status === 'approved') {
          title = "SKP Disetujui";
          message = "SKP Anda telah disetujui oleh pimpinan.";
          type = "success";
        } else if (status === 'revised' || status === 'rejected') {
          title = "SKP Perlu Direvisi";
          message = `SKP Anda perlu direvisi. Catatan: ${review_note || 'Tidak ada catatan'}`;
          type = "warning";
        }
        
        if (title) {
          db.prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)")
            .run(skp.user_id, title, message, type);
        }
      }
        
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Database error" });
    }
  });

  // Activity Routes
  app.get("/api/activities", authenticateToken, (req: any, res) => {
    try {
      const activities = db.prepare("SELECT * FROM activities WHERE user_id = ? ORDER BY date DESC").all(req.user.id);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.post("/api/activities", authenticateToken, (req: any, res) => {
    try {
      const { date, skp_id, ik_id, sk_id, description } = req.body;
      const result = db.prepare("INSERT INTO activities (user_id, date, skp_id, ik_id, sk_id, description, status) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .run(req.user.id, date, skp_id, ik_id, sk_id, description, 'pending');
        
      // Create notification for successful activity log
      db.prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)")
        .run(req.user.id, "Aktivitas Dicatat", "Laporan kinerja harian Anda berhasil disimpan.", "success");
        
      res.json({ id: result.lastInsertRowid });
    } catch (error) {
      res.status(500).json({ message: "Database error" });
    }
  });

  // Notification Routes
  app.get("/api/notifications", authenticateToken, (req: any, res) => {
    try {
      const notifications = db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20").all(req.user.id);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Database error" });
    }
  });

  app.patch("/api/notifications/:id/read", authenticateToken, (req: any, res) => {
    try {
      db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Database error" });
    }
  });

  // Stats for Dashboard
  app.get("/api/stats", authenticateToken, (req: any, res) => {
    try {
      const totalSkps = db.prepare("SELECT COUNT(*) as count FROM skps").get() as any;
      const pendingSkps = db.prepare("SELECT COUNT(*) as count FROM skps WHERE status = 'pending'").get() as any;
      const approvedSkps = db.prepare("SELECT COUNT(*) as count FROM skps WHERE status = 'approved'").get() as any;
      const totalActivities = db.prepare("SELECT COUNT(*) as count FROM activities").get() as any;

      // Get monthly trend data
      const monthlyData = db.prepare(`
        SELECT strftime('%m', date) as month, COUNT(*) as count 
        FROM activities 
        GROUP BY month 
        ORDER BY month
      `).all();

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
      const performanceTrend = monthlyData.map((d: any) => ({
        name: months[parseInt(d.month) - 1],
        count: d.count
      }));

      // Get progress per SK/IKSK (using sk_id which stores IKSK)
      const progressData = db.prepare(`
        SELECT sk_id as name, COUNT(*) as count 
        FROM activities 
        GROUP BY sk_id 
        ORDER BY count DESC 
        LIMIT 5
      `).all();

      res.json({
        totalSkps: totalSkps.count,
        pendingSkps: pendingSkps.count,
        approvedSkps: approvedSkps.count,
        totalActivities: totalActivities.count,
        performanceTrend: performanceTrend.length > 0 ? performanceTrend : [
          { name: 'Jan', count: 0 }, { name: 'Feb', count: 0 }, { name: 'Mar', count: 0 }
        ],
        progressData: progressData.length > 0 ? progressData : [
          { name: 'Belum ada data', count: 0 }
        ]
      });
    } catch (error) {
      res.status(500).json({ message: "Database error" });
    }
  });

  // SKP PDF analysis route
  app.post("/api/analyze-skp", authenticateToken, async (req: any, res) => {
    try {
      const { base64Data, mimeType } = req.body;
      
      console.log(`Received PDF for analysis. Size: ${base64Data.length} bytes, MimeType: ${mimeType}`);

      // 1. Convert base64 back to buffer for pdf-parse
      const pdfBuffer = Buffer.from(base64Data, 'base64');
      
      // 2. Extract text from PDF
      const pdfData = await pdfParse(pdfBuffer);
      const extractedText = pdfData.text;
      
      console.log("PDF Text Extracted successfully. Length:", extractedText.length);
      const parsed = extractRhkFromSkpText(extractedText);
      console.log("RHK extracted locally:", parsed.length);
      res.json(parsed);
    } catch (error: any) {
      console.error("SKP analysis error:", error?.message || error);
      res.status(500).json({ message: "Gagal menganalisis dokumen", error: error?.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
