import { v2 as cloudinary } from "cloudinary";
import productModel from "../models/productModel.js";

// function for adding product
const addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      subCategory,
      bestseller,
      sizes,
      stock,
    } = req.body;

    // Validate stock is a non-negative integer
    const stockNum = Number(stock);
    if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
      return res.json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    const image1 = req.files.image1 && req.files.image1[0];
    const image2 = req.files.image2 && req.files.image2[0];
    const image3 = req.files.image3 && req.files.image3[0];
    const image4 = req.files.image4 && req.files.image4[0];

    const images = [image1, image2, image3, image4].filter(
      (item) => item !== undefined
    );

    let imagesUrl = await Promise.all(
      images.map(async (item) => {
        let result = await cloudinary.uploader.upload(item.path, {
          resource_type: "image",
        });
        return result.secure_url;
      })
    );

    const productData = {
      name,
      description,
      category,
      price: Number(price),
      subCategory,
      bestseller: bestseller === "true" ? true : false,
      sizes: JSON.parse(sizes.replace(/'/g, '"')),
      image: imagesUrl,
      date: Date.now(),
      stock: stockNum,
    };

    const product = new productModel(productData);
    await product.save();

    res.json({ success: true, message: "Product Added" });
  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
    console.log(error);
  }
};

// function for updating product
const updateProduct = async (req, res) => {
  try {
    const {
      productId,
      name,
      description,
      price,
      category,
      subCategory,
      bestseller,
      sizes,
      stock,
      existingImages,
    } = req.body;

    // Validate stock is a non-negative integer
    const stockNum = Number(stock);
    if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
      return res.json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    // Find existing product
    const product = await productModel.findById(productId);
    if (!product) {
      return res.json({
        success: false,
        message: "Product not found",
      });
    }

    // Get new images
    const image1 = req.files?.image1 && req.files.image1[0];
    const image2 = req.files?.image2 && req.files.image2[0];
    const image3 = req.files?.image3 && req.files.image3[0];
    const image4 = req.files?.image4 && req.files.image4[0];

    // Parse existing images
    let currentImages = [];
    try {
      currentImages = JSON.parse(existingImages);
    } catch (error) {
      currentImages = product.image || [];
    }

    // Upload new images
    const newImages = [image1, image2, image3, image4];
    let uploadedUrls = [];

    for (let i = 0; i < newImages.length; i++) {
      if (newImages[i]) {
        try {
          const result = await cloudinary.uploader.upload(newImages[i].path, {
            resource_type: "image",
          });
          uploadedUrls[i] = result.secure_url;
        } catch (error) {
          console.log("Image upload error:", error);
          uploadedUrls[i] = currentImages[i] || null;
        }
      } else {
        uploadedUrls[i] = currentImages[i] || null;
      }
    }

    const finalImages = uploadedUrls.filter((url) => url !== null);

    if (finalImages.length === 0) {
      return res.json({
        success: false,
        message: "At least one image is required",
      });
    }

    // Parse sizes
    let parsedSizes = [];
    try {
      parsedSizes = JSON.parse(sizes.replace(/'/g, '"'));
    } catch (error) {
      parsedSizes = [];
    }

    const updateData = {
      name,
      description,
      category,
      price: Number(price),
      subCategory,
      bestSeller: bestseller === "true" || bestseller === true ? true : false,
      sizes: parsedSizes,
      image: finalImages,
      stock: stockNum,
    };

    await productModel.findByIdAndUpdate(productId, updateData);

    res.json({ success: true, message: "Product Updated" });
  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
    console.log(error);
  }
};

// function for listing product
const listProducts = async (req, res) => {
  try {
    const products = await productModel.find({});
    res.json({ success: true, products });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

// function for removing product
const removeProduct = async (req, res) => {
  try {
    await productModel.findByIdAndDelete(req.body.id);
    res.json({
      success: true,
      message: "Product Removed",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

// function for getting single product info
const singleProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    const product = await productModel.findById(productId);

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

export { listProducts, addProduct, removeProduct, singleProduct, updateProduct };
