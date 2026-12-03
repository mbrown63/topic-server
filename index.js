require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const Joi = require("joi");
const mongoose = require("mongoose");
const path = require("path");
const crypto = require("crypto");
const app = express();

app.use(express.static("public"));
app.use(express.json());
app.use(cors());

// Configure studio image uploads.
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "./public/images/");
    },
    filename: (req, file, cb) => {
        cb(null, crypto.randomUUID() + path.extname(file.originalname));
    },
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Please upload a valid image."));
        }
    }
});

// Create the MongoDB studio schema.
const studioSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    services: {
        type: [String],
        required: true
    },
    main_image: {
        type: String
    }
});

// Create the MongoDB model.
const Studio = mongoose.model("Studio", studioSchema);

// Keep the original studio information.
const defaultStudios = [
    {
        "name": "Recording Studio",
        "description": "Professional recording sessions",
        "services": [
            "Music recording",
            "Audio mixing",
            "Vocal production"
        ],
        "main_image": "recording.jpg"
    },
    {
        "name": "Photography Studio",
        "description": "Creative photography sessions",
        "services": [
            "Portrait photography",
            "Creative photoshoots",
            "Professional editing"
        ],
        "main_image": "photography.jpg"
    },
    {
        "name": "Production Studio",
        "description": "Creative video production",
        "services": [
            "Music videos",
            "Video editing",
            "Content creation"
        ],
        "main_image": "production.jpg"
    }
];

// Retrieve all studios from MongoDB.
app.get("/api/studios", async (req, res) => {
    try {
        const studios = await Studio.find();
        res.send(studios);
    } catch (error) {
        res.status(500).send("Unable to retrieve studios.");
    }
});

// Add a new studio to MongoDB.
app.post("/api/studios", upload.single("img"), async (req, res) => {
    const result = validateStudio(req.body);

    if (result.error) {
        console.log("Error in studio validation");
        res.status(400).send(result.error.details[0].message);
        return;
    }

    try {
        const studio = new Studio({
            name: result.value.name,
            description: result.value.description,
            services: result.value.services,
            main_image: req.file ? req.file.filename : undefined
        });

        const savedStudio = await studio.save();

        res.status(201).send(savedStudio);
    } catch (error) {
        res.status(500).send("Unable to add studio.");
    }
});

// Update an existing studio in MongoDB.
app.put("/api/studios/:id", upload.single("img"), async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(400).send("Invalid studio ID.");
        return;
    }

    const result = validateStudio(req.body);

    if (result.error) {
        console.log("Error in studio validation");
        res.status(400).send(result.error.details[0].message);
        return;
    }

    try {
        const studio = await Studio.findById(req.params.id);

        if (!studio) {
            res.status(404).send("Studio not found");
            return;
        }

        studio.name = result.value.name;
        studio.description = result.value.description;
        studio.services = result.value.services;

        if (req.file) {
            studio.main_image = req.file.filename;
        }

        const updatedStudio = await studio.save();

        res.status(200).send(updatedStudio);
    } catch (error) {
        res.status(500).send("Unable to update studio.");
    }
});

// Delete a studio from MongoDB.
app.delete("/api/studios/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(400).send("Invalid studio ID.");
        return;
    }

    try {
        const studio = await Studio.findByIdAndDelete(req.params.id);

        if (!studio) {
            res.status(404).send("Studio not found");
            return;
        }

        res.status(200).send(studio);
    } catch (error) {
        res.status(500).send("Unable to delete studio.");
    }
});

// Validate studio information using Joi.
const validateStudio = (studio) => {
    const schema = Joi.object({
        name: Joi.string().trim().min(3).max(100).required(),
        description: Joi.string().trim().min(10).max(200).required(),
        services: Joi.array().items(Joi.string().trim().min(2).required()).min(1).required()
    });

    const formattedStudio = {
        ...studio,
        services: typeof studio.services === "string"
        ? studio.services.split(/\r?\n/).map(service => service.trim()).filter(service => service !== "")
        : studio.services
    }

    return schema.validate(formattedStudio);
};

// Handle image upload errors.
app.use((error, req, res, next) => {
    res.status(400).send(error.message);
});

// Connect to MongoDB and start the server.
const startServer = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Connected to MongoDB");

        // Add the original studios only when initializing the collection.
        const collections = await mongoose.connection.db.listCollections({
            name: Studio.collection.name
        }).toArray();

        if (collections.length === 0) {
            await Studio.insertMany(defaultStudios);
            console.log("Default studios added");
        }

        app.listen(process.env.PORT || 3001, () => {
            console.log("Server is up and running");
        });
    } catch (error) {
        console.log("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

startServer();