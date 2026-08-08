import express from "express";
import Listing from "../models/Listing.js";
import authMiddleware from "../middleware/auth.js";
import checkOwner from "../middleware/checkOwner.js";
import upload from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();

// Creating new listings

router.post(
  "/",
  authMiddleware,
  upload.array("images", 5),
  async (req, res) => {
    try {
      const { title, description, price, category, condition, location } =
        req.body;

      if (
        !title ||
        !description ||
        !price ||
        !category ||
        !condition ||
        !location
      ) {
        return res.status(400).json({
          message: "All fields are required",
        });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          message: "Please upload atleast one image",
        });
      }

      const images = [];

      for (let i = 0; i < req.files.length; i++) {
        images.push({
          url: req.files[i].path,
          public_id: req.files[i].filename,
        });
      }

      const newListing = new Listing({
        title,
        description,
        price: Number(price),
        category,
        condition,
        location,
        images,
        seller: req.user.id,
      });

      const savedListing = await newListing.save();

      res.status(201).json(savedListing);
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Server Error" });
    }
  },
);

// Get all listings with optional filters
router.get("/", async (req, res) => {
  try {
    const { search, category } = req.query;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 12;

    const filter = { isSold: false };

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }
    if (category) {
      filter.category = category;
    }

    const skip = (page - 1) * limit;

    const listings = await Listing.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("seller", "name phone");

    const total = await Listing.countDocuments(filter);

    res.json({
      listings,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

// Get all listings of the logged-in user

router.get("/my-listings", authMiddleware, async (req, res) => {
  try {
    const listings = await Listing.find({ seller: req.user.id }).sort({
      createdAt: -1,
    });

    res.json(listings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

// Get a single listing

router.get("/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      "seller",
      "name phone email",
    );

    if (!listing) {
      res.status(404).json({ message: "Listing not found" });
    }

    res.json(listing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Updating a listing

router.put(
  "/:id",
  authMiddleware,
  checkOwner,
  upload.array("images", 5),
  async (req, res) => {
    try {
      const listing = req.listing;
      // console.log(req.listing)
      const { title, description, price, category, condition, location } =
        req.body;

      if (title) {
        listing.title = title;
      }
      if (description) {
        listing.description = description;
      }
      if (price) {
        listing.price = Number(price);
      }
      if (category) {
        listing.category = category;
      }
      if (condition) {
        listing.condition = condition;
      }
      if (location) {
        listing.location = location;
      }

      if (req.files && req.files.length > 0) {
        for (let i = 0; i < listing.images.length; i++) {
          await cloudinary.uploader.destroy(listing.images[i].public_id);
        }

        const newImages = [];
        for (let i = 0; i < req.files.length; i++) {
          newImages.push({
            url: req.files[i].path,
            public_id: req.files[i].filename,
          });

          listing.images = newImages;
        }
      }

      const updated = await listing.save();

      res.json(updated);
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Sever Error" });
    }
  },
);

// Sold patch

router.patch("/:id/sold", authMiddleware, checkOwner, async (req, res) => {
  try {
    const listing = req.listing;

    listing.isSold = !listing.isSold;
    await listing.save();

    res.json(listing);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
});

// Delete a listing

router.delete("/:id", authMiddleware, checkOwner, async (req, res) => {
  try {
    const listing = req.listing;

    //delete images from cloudinary
    for (let i = 0; i < listing.images.length; i++) {
      await cloudinary.uploader.destroy(listing.images[i].public_id);
    }

    await listing.deleteOne();

    res.json({ message: "Listing Deleted" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;
