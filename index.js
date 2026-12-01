const express = require("express");
const cors = require("cors");
const multer = require("multer");
const Joi = require("joi");
const app = express();

app.use(express.static("public"));
app.use(express.json());
app.use(cors());

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "./public/images/");
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    },
});

const upload = multer({ storage: storage });

let studios = [
    {
        "_id": 1,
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
        "_id": 2,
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
        "_id": 3,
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

app.get("/api/studios", (req, res) => {
    res.send(studios);
});

app.post("/api/studios", upload.single("img"), (req, res) => { 
// This allows React to send new studio information to your server. 
    const result = validateStudio(req.body);

    if (result.error) {
        console.log("Error in studio validation");
        res.status(400).send(result.error.details[0].message);
        return;
    }

    const studio = {
        _id: Math.max(0, ...studios.map(studio => studio._id)) + 1,
        name: result.value.name,
        description: result.value.description,
        services: result.value.services,
        main_image: req.file ? req.file.filename : undefined
    };

    studios.push(studio);

    res.status(201).send(studio);
});

app.put("/api/studios/:id", upload.single("img"), (req, res) => {
    // This allows React to send updated studio information to your server.
    const studio = studios.find(studio => studio._id === parseInt(req.params.id));

    if (!studio) {
        res.status(404).send("Studio not found");
        return;
    }

    const result = validateStudio(req.body);

    if (result.error) {
        console.log("Error in studio validation");
        res.status(400).send(result.error.details[0].message);
        return;
    }

    studio.name = result.value.name;
    studio.description = result.value.description;
    studio.services = result.value.services;

    if (req.file) {
        studio.main_image = req.file.filename;
    }

    res.status(200).send(studio);
});

app.delete("/api/studios/:id", (req, res) => {
    // This allows React to delete a studio from the server.
    const studio = studios.find((s) => s._id === parseInt(req.params.id));

    if (!studio) {
        res.status(404).send("Studio not found");
        return;
    }

    const index = studios.indexOf(studio);
    studios.splice(index, 1);

    res.status(200).send(studio);
});

const validateStudio = (studio) => {
// This checks the submitted information before adding it to the array.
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

app.listen(process.env.PORT || 3001, () => {
    console.log("Server is up and running");
});