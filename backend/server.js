const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const sql = require("mssql");
const path = require("path");
const jwt = require("jsonwebtoken"); // <--- Thêm thư viện JWT ở đây

const app = express();

// ================= CONFIG EJS & STATIC FILES =================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../frontend")); 
app.use(express.static(path.join(__dirname, "../frontend")));

app.use(cors({ origin: "*" }));
app.use(express.json());

// ================= CONFIG SQL SERVER =================
const config = {
    user: "sa",
    password: "12345678",
    // Đối với SQL Express, dùng 'localhost\\SQLEXPRESS' hoặc '127.0.0.1\\SQLEXPRESS'
    server: "localhost", 
    database: "NentangCLB",
    port: 1433,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true
    }
};

let pool;
// Khóa bí mật dùng để tạo JWT
const JWT_SECRET = "CLB_CONNECT_SECRET_KEY_2026"; 

// ================= CONNECT DB =================
async function connectDB() {
    try {
        pool = await sql.connect(config);
        console.log("✅ Connected SQL Server (SQLEXPRESS)");
    } catch (err) {
        console.error("❌ DB Error: ", err.message);
        console.log("👉 Mẹo: Hãy chắc chắn bạn đã Restart SQL Service và bật TCP/IP port 1433.");
    }
}

connectDB();

// ================= UTILS =================
function generateUserCode() {
    return "SV" + Date.now();
}

// ================= MIDDLEWARE CHECK DB =================
function ensureDB(req, res, next) {
    if (!pool) {
        return res.status(500).json({ message: "Database not ready" });
    }
    next();
}

// ================= VIEW ROUTES (Giao diện) =================
// Đảm bảo bạn có file ./routes/viewRoutes.js, nếu không thì tạm thời comment 2 dòng này lại
const viewRoutes = require("./routes/viewRoutes");
app.use("/", viewRoutes); 

// ================= AUTH API (ĐĂNG KÝ / ĐĂNG NHẬP) =================

// 1. API Đăng ký
app.post("/api/register", ensureDB, async (req, res) => {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({ message: "Thiếu thông tin" });
    }
    
    try {
        // Kiểm tra xem email đã tồn tại chưa
        const check = await pool.request()
            .input("email", sql.VarChar, email)
            .query("SELECT id FROM users WHERE email = @email");

        if (check.recordset.length > 0) {
            return res.status(400).json({ message: "Email đã tồn tại trong hệ thống" });
        }
        
        // Mã hóa mật khẩu
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Lưu vào database
        await pool.request()
            .input("code", sql.VarChar, generateUserCode())
            .input("name", sql.NVarChar, name)
            .input("email", sql.VarChar, email)
            .input("password", sql.VarChar, hashedPassword)
            .query(`
                INSERT INTO users (user_code, full_name, email, password)
                VALUES (@code, @name, @email, @password)
            `);
            
        res.json({ message: "Đăng ký thành công" });
    } catch (err) {
        console.error("Lỗi đăng ký:", err);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 2. API Đăng nhập
app.post("/api/login", ensureDB, async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Vui lòng nhập đủ thông tin!" });

    try {
        // 1. Tìm user và join với bảng roles để lấy role_name
        const result = await pool.request()
            .input("email", sql.VarChar, email) 
            .query(`
                SELECT u.*, r.role_name 
                FROM users u
                LEFT JOIN user_roles ur ON u.id = ur.user_id
                LEFT JOIN roles r ON ur.role_id = r.id
                WHERE u.email = @email
            `);
            
        const user = result.recordset[0];
        if (!user) return res.status(404).json({ message: "Email không tồn tại!" });

        // 2. Kiểm tra mật khẩu
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: "Mật khẩu không chính xác!" });

        // 3. Tạo Token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role_name },
            JWT_SECRET,
            { expiresIn: "24h" }
        );

        // 4. Trả kết quả (gửi kèm role_name)
        res.json({
            message: "Đăng nhập thành công!",
            token: token,
            user_id: user.id,
            user_code: user.user_code,
            name: user.full_name,
            avatar: user.avatar || null,
            role: user.role_name || 'student' // Mặc định là student nếu không có role
        });

    } catch (err) {
        console.error("Lỗi API Đăng nhập:", err);
        res.status(500).json({ message: "Lỗi máy chủ!" });
    }
});

// ================= CLUBS API =================
app.get("/api/clubs", ensureDB, async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT c.id, c.club_name, c.club_code, c.description, c.created_at,
                   u.full_name AS creator,
                   (SELECT COUNT(*) FROM club_members cm WHERE cm.club_id = c.id) AS member_count
            FROM clubs c LEFT JOIN users u ON c.created_by = u.id
        `);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ================= EVENTS API =================
app.get("/api/events", ensureDB, async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT e.id, e.event_name, e.description, e.location, e.start_time, e.end_time, c.club_name
            FROM events e JOIN clubs c ON e.club_id = c.id
            ORDER BY e.start_time ASC
        `);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ================= POSTS API =================
app.get("/api/posts", ensureDB, async (req, res) => {
    const club = req.query.club;
    try {
        const request = pool.request();
        let query = `
            SELECT p.id, p.title, p.content, p.image, p.likes, p.views, p.comments, p.type, p.created_at,
                   c.id AS club_id, c.club_name, c.club_code
            FROM posts p LEFT JOIN clubs c ON p.club_id = c.id
        `;
        if (club && club !== "all") {
            query += ` WHERE c.club_code = @club`;
            request.input("club", sql.VarChar, club);
        }
        query += ` ORDER BY p.created_at DESC`;
        const result = await request.query(query);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ message: "Lỗi load posts" });
    }
});

// ================= LIKE/VIEW/SAVE API =================
app.post("/api/posts/like/:id", ensureDB, async (req, res) => {
    try {
        await pool.request().input("id", sql.Int, req.params.id).query(`UPDATE posts SET likes = likes + 1 WHERE id = @id`);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ message: "Like error" }); }
});

app.post("/api/posts/view/:id", ensureDB, async (req, res) => {
    try {
        await pool.request().input("id", sql.Int, req.params.id).query(`UPDATE posts SET views = views + 1 WHERE id = @id`);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ message: "View error" }); }
});

app.post("/api/posts/save", ensureDB, async (req, res) => {
    const { user_id, post_id } = req.body;
    try {
        const check = await pool.request().input("user_id", sql.Int, user_id).input("post_id", sql.Int, post_id)
            .query(`SELECT id FROM saved_posts WHERE user_id = @user_id AND post_id = @post_id`);
        if (check.recordset.length > 0) return res.json({ message: "Đã lưu trước đó" });
        await pool.request().input("user_id", sql.Int, user_id).input("post_id", sql.Int, post_id)
            .query(`INSERT INTO saved_posts (user_id, post_id) VALUES (@user_id, @post_id)`);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ message: "Save error" }); }
});

// ================= START SERVER =================
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running: http://localhost:${PORT}`);
});