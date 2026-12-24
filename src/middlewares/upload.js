const multer = require("multer");
const mime = require("mime-types");
const path = require("path");
const fs = require("fs");
const { S3Client } = require("@aws-sdk/client-s3");
const multerS3 = require("multer-s3");

const useS3 = process.env.STORAGE_DRIVER === "s3";

let upload;

if (useS3) {
  const s3 = new S3Client({
    region: process.env.AWS_REGION
  });

  upload = multer({
    storage: multerS3({
      s3,
      bucket: process.env.AWS_BUCKET,

      contentType: (req, file, cb) => {
        const contentType =
          mime.lookup(file.originalname) || file.mimetype;

        cb(null, contentType);
      },

      contentDisposition: "inline",

      key: (req, file, cb) => {
        let folder = "shops";

        if (req.originalUrl.includes("upload/slider")) {
          folder = "slides";
        } else if (
          req.originalUrl.includes("addproduct") ||
          req.originalUrl.includes("updateproduct")
        ) {
          folder = "products";
        } else if (req.originalUrl.includes("category")) {
          folder = "categories";
        } else if (req.originalUrl.includes("/admin/brands")) {
          folder = "brands";
        }

        cb(
          null,
          `${folder}/${Date.now()}-${Math.round(
            Math.random() * 1e9
          )}${path.extname(file.originalname)}`
        );
      }
    })
  });

} else {
  // Existing local upload logic unchanged
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      let uploadPath = "uploads/shops";

      if (req.originalUrl.includes("upload/slider")) {
        uploadPath = "uploads/slides";
      } else if (
        req.originalUrl.includes("addproduct") ||
        req.originalUrl.includes("updateproduct")
      ) {
        uploadPath = "uploads/products";
      } else if (req.originalUrl.includes("category")) {
        uploadPath = "uploads/categories";
      } else if (req.originalUrl.includes("/admin/brands")) {
        uploadPath = "uploads/brands";
      }

      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }

      cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
      cb(
        null,
        Date.now() +
          "-" +
          Math.round(Math.random() * 1e9) +
          path.extname(file.originalname)
      );
    }
  });

  upload = multer({ storage });
}

module.exports = upload;