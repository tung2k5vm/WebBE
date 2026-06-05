const express = require("express");
const User = require("../db/userModel");
const router = express.Router();
const mongoose = require("mongoose");

router.post("/login", async (request, response) => {
  try {
    request.body.login_name = request.body.login_name.toLowerCase();
    if (request.body.login_name && request.body.password) {
      const user = await User.findOne({ login_name: request.body.login_name });
      if (user && user.password === request.body.password) {
        request.session.login_name = user.login_name;
        response.status(200).send(user);
      } else {
        response.status(400).send({ message: "Tên đăng nhập hoặc mật khẩu không đúng." });
      }
    } else {
      response.status(400).send({ message: "Vui lòng nhập tên đăng nhập." });
    }
  } catch (error) {
    response.status(500).send({ message: "Lỗi Server", error });
  }
});

router.post("/logout", async (request, response) => {
  try {
    request.session.destroy();
    response.status(200).send({message:"Dang xuat thanh cong"});
  } catch (error) {
    response.status(500).send({ message: "Lỗi Server", error });
  }
});

module.exports = router;