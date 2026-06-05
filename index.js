const express = require("express");
const path = require("path");
const app = express();
const cors = require("cors");
const session = require("express-session");
const dbConnect = require("./db/dbConnect");

const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AdminRouter = require("./routes/AdminRouter");
const CommentRouter = require("./routes/CommentRouter");

dbConnect();

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true, 
}));
app.use(express.json());

// Cấu hình express-session
app.use(session({
  secret: "photo-sharing-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true },
}));

app.use("/images", express.static(path.join(__dirname, "images")));
app.use("/admin", AdminRouter); 

app.use((req, res, next) => {
  if (req.path === "/api/user" && req.method === "POST") {
    return next();
  }

  if (!req.session.login_name) {
    return res.status(401).json({ message: "Chưa đăng nhập. Truy cập bị từ chối!" });
  }
  next();
});

app.use("/api/user", UserRouter);
app.use("/api/photo", PhotoRouter);
app.use("/api/comments", CommentRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

app.listen(8081, () => {
  console.log("server listening on port 8081");
});
