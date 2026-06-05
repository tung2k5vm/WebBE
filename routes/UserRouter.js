const express = require("express");
const User = require("../db/userModel");
const router = express.Router();
const mongoose = require("mongoose");

// Đăng ký User mới
router.post("/", async (req, res) => {
  const { login_name, password, first_name, last_name, location, description, occupation } = req.body;
  if (!login_name || !password || !first_name || !last_name) {
    return res.status(400).send({ message: "Vui lòng nhập đầy đủ Tên đăng nhập, Mật khẩu, Họ và Tên." });
  }

  try {
    const existingUser = await User.findOne({ login_name: login_name.toLowerCase() });
    if (existingUser) {
      return res.status(400).send({ message: "Tên đăng nhập đã tồn tại." });
    }

    const newUser = new User({
      login_name: login_name.toLowerCase(),
      password,
      first_name,
      last_name,
      location,
      description,
      occupation
    });

    await newUser.save();
    res.status(200).send({ login_name: newUser.login_name });
  } catch (error) {
    res.status(500).send({ message: "Lỗi Server", error });
  }
});
router.get("/list", async (request, response) => {
  try {
    const userList = await User.find({}, "_id first_name last_name"); 
    response.status(200).send(userList);
  } catch (error) {
    response.status(500).send({ message: "Lỗi Server", error });
  }
});

router.get("/:id", async (request, response) => {
  const userId = request.params.id;

  // Kiểm tra xem chuỗi ID gửi lên có đúng định dạng ObjectId của MongoDB không
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return response.status(400).send({ message: "ID người dùng không hợp lệ." });
  }

  try {
    // Tìm user theo ID và chỉ lấy các trường được yêu cầu
    const user = await User.findById(userId, "_id first_name last_name location description occupation");
    
    // Nếu ID hợp lệ nhưng không có user nào trong DB
    if (!user) {
      return response.status(400).send({ message: "Không tìm thấy người dùng này." });
    }

    response.status(200).send(user);
  } catch (error) {
    response.status(500).send({ message: "Lỗi Server", error });
  }
});

module.exports = router;