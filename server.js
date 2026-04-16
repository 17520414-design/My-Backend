const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/mydb")
.then(() => console.log("Kết nối DB thành công"))
.catch(err => console.log(err));
const UserSchema = new mongoose.Schema({
    username: String,
    password: String
});

const User = mongoose.model("User", UserSchema);
const express = require("express");
const app = express();
const cors = require("cors");
app.use(cors());

app.use(express.json());

// test
app.get("/", (req, res) => {
    res.send("Server đang chạy 😎");
});

// login
const jwt = require("jsonwebtoken");

const SECRET = "mysecretkey";

app.post("/login", async (req, res) => {
    const { username, password } = req.body;

    const user = await User.findOne({ username, password });

    if (user) {
        const token = jwt.sign(
            { username: user.username },
            SECRET,
            { expiresIn: "1h" }
        );

        res.json({ message: "Đăng nhập thành công", token });
    } else {
        res.json({ message: "Sai tài khoản" });
    }
});
app.get("/profile", (req, res) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, SECRET);
        res.json({ message: "Xin chào " + decoded.username });
    } catch {
        res.status(401).json({ message: "Token không hợp lệ" });
    }
});
app.post("/register", async (req, res) => {
    const { username, password } = req.body;

    const user = new User({ username, password });
    await user.save();

    res.json({ message: "Đăng ký thành công" });
});
app.listen(3000, () => {
    console.log("Server chạy tại http://localhost:3000");
});
