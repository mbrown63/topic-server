const express = require("express");
const cors = require("cors");
const multer = require("multer");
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

app.listen(process.env.PORT || 3001, () => {
    console.log("Server is up and running");
});