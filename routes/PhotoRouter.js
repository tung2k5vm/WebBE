const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "images/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});
const upload = multer({ storage: storage });

// GET /api/photo/photosOfUser/:id — lấy toàn bộ ảnh và comment của 1 user
router.get("/photosOfUser/:id", async (request, response) => {
  const userId = request.params.id;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return response.status(400).send({ message: "ID không hợp lệ." });
  }

  try {
    const photos = await Photo.find({ user_id: userId }, "_id user_id comments file_name date_time")
      .populate({ path: "comments.user_id", model: "Users", select: "_id first_name last_name" })
      .lean();

    const formattedPhotos = photos.map(photo => {
      photo.comments = (photo.comments || []).map(comment => {
        comment.user = comment.user_id;
        delete comment.user_id;
        return comment;
      });
      return photo;
    });

    response.status(200).send(formattedPhotos);
  } catch (error) {
    response.status(500).send({ message: "Lỗi Server", error });
  }
});

router.post("/commentsOfPhoto/:photo_id", async (request, response) => {
  const photo_id = request.params.photo_id;
  // const user_id = request.body.user_id;
  const comment = request.body.comment;

  if(!request.session.login_name){
    return response.status(401);
  }

  try{
    const comment_id = new mongoose.Types.ObjectId();
    const user = request.session.login_name;

    const user_obj = await User.findOne({login_name: user});
    const photo = await Photo.findOne({_id: photo_id}); 
    if(!user_obj || !photo){
      return response.status(404).send({ message: "Không tìm thấy user hoặc photo." });
    }
    photo.comments.push({
      user_id: user_obj._id,
      comment: comment,
      date_time: new Date()
    });
    await photo.save();
    response.status(200).send({ message: "Comment added successfully." });
    
  }
  catch (error) {
    response.status(500).send({ message: "Lỗi Server", error });
  }
})


router.post("/new", upload.single("photo"), async (req, res) => {
  if (!req.session.login_name) {
    return res.status(401).send({ message: "Vui lòng đăng nhập" });
  }

  if (!req.file) {
    return res.status(400).send({ message: "Không có file nào được tải lên" });
  }

  try {
    const user = await User.findOne({ login_name: req.session.login_name });
    if (!user) {
      return res.status(404).send({ message: "Không tìm thấy user" });
    }

    const newPhoto = new Photo({
      file_name: req.file.filename,
      date_time: new Date(),
      user_id: user._id,
      comments: [],
    });

    await newPhoto.save();
    res.status(200).send(newPhoto);
  } catch (error) {
    res.status(500).send({ message: "Lỗi server", error });
  }
});

module.exports = router;