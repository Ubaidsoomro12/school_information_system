
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Test API Route run this URL on browser or postman http://localhost:5000/checkdb
app.get("/checkdb", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Modern School Information System API is running."
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running successfully on port ${PORT}`);
    });
};

startServer();
