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

app.post("/api/studios", (req, res) => { 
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
        main_image: "recording.jpg"
    };

    studios.push(studio);

    res.status(201).send(studio);
});

const validateStudio = (studio) => {
// This checks the submitted information before adding it to the array.
    const schema = Joi.object({
        name: Joi.string().trim().min(3).max(100).required(),
        description: Joi.string().trim().min(10).max(200).required(),
        services: Joi.array().items(Joi.string().trim().min(2).required()).min(1).required()
    });

    return schema.validate(studio);
};

app.listen(process.env.PORT || 3001, () => {
    console.log("Server is up and running");
});