import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";

// Add products to user's cart
const addToCart = async (req, res) => {
  try {
    const { userId, itemId, size } = req.body;

    // Get product stock information
    const product = await productModel.findById(itemId);
    if (!product) {
      return res.json({
        success: false,
        message: "Product not found",
      });
    }

    const userData = await userModel.findById(userId);
    let cartData = await userData.cartData;

    // Calculate current quantity in cart for this item and size
    let currentQuantity = 0;
    if (cartData[itemId] && cartData[itemId][size]) {
      currentQuantity = cartData[itemId][size];
    }

    // Check if adding one more would exceed stock
    if (currentQuantity + 1 > product.stock) {
      return res.json({
        success: false,
        message: `Cannot add more. Only ${product.stock} items in stock.`,
      });
    }

    if (cartData[itemId]) {
      if (cartData[itemId][size]) {
        cartData[itemId][size] += 1;
      } else {
        cartData[itemId][size] = 1;
      }
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }

    await userModel.findByIdAndUpdate(userId, { cartData });

    res.json({
      success: true,
      message: "Added to cart",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

// Update user's cart
const updateCart = async (req, res) => {
  try {
    const { userId, itemId, size, quantity } = req.body;

    // Get product stock information if quantity > 0
    if (quantity > 0) {
      const product = await productModel.findById(itemId);
      if (!product) {
        return res.json({
          success: false,
          message: "Product not found",
        });
      }

      // Check if new quantity exceeds stock
      if (quantity > product.stock) {
        return res.json({
          success: false,
          message: `Cannot set quantity to ${quantity}. Only ${product.stock} items in stock.`,
        });
      }
    }

    const userData = await userModel.findById(userId);
    let cartData = await userData.cartData;

    cartData[itemId][size] = quantity;

    await userModel.findByIdAndUpdate(userId, { cartData });

    res.json({
      success: true,
      message: "Cart Updated",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

// Get user's cart data
const getUserCart = async (req, res) => {
  try {
    const { userId } = req.body;

    const userData = await userModel.findById(userId);
    let cartData = await userData.cartData;

    res.json({
      success: true,
      cartData,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

export { addToCart, updateCart, getUserCart };
