const express = require("express");
const router = express.Router();

const controller = require("../controllers/schoolController");
const { protect } = require("../middleware/authMiddleware");

// Validate that all required handlers exist as functions.
// If this throws, the controller file is missing exports — re-copy schoolController.js.
const required = [
    "listSchools",
    "getSchool",
    "createSchool",
    "updateSchool",
    "deleteSchool"
];

for (const name of required) {
    if (typeof controller[name] !== "function") {
        throw new Error(
            `schoolController.${name} is not a function (got ${typeof controller[name]}). ` +
            `Check server/controllers/schoolController.js exports.`
        );
    }
}

const {
    listSchools,
    getSchool,
    createSchool,
    updateSchool,
    deleteSchool
} = controller;

router.use(protect);

router.get("/", listSchools);
router.get("/:id", getSchool);
router.post("/", createSchool);
router.put("/:id", updateSchool);
router.delete("/:id", deleteSchool);

module.exports = router;