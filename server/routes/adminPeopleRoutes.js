const express = require("express");
const router = express.Router();

const controller = require("../controllers/adminPeopleController");
const { protect } = require("../middleware/authMiddleware");

const required = [
    "listStaffRoles",
    "listPeople",
    "getPerson",
    "createPerson",
    "updatePerson",
    "deletePerson"
];

for (const name of required) {
    if (typeof controller[name] !== "function") {
        throw new Error(
            `adminPeopleController.${name} is not a function (got ${typeof controller[name]}).`
        );
    }
}

const {
    listStaffRoles,
    listPeople,
    getPerson,
    createPerson,
    updatePerson,
    deletePerson
} = controller;

router.use(protect);

// Admin only (roleId 2)
function adminOnly(req, res, next) {
    const roleId = req.user?.role?.roleId ?? req.user?.roleId;
    if (roleId !== 2) {
        return res.status(403).json({
            success: false,
            message: "Admin access required"
        });
    }
    next();
}

router.use(adminOnly);

// Roles list for the Staff form dropdown
router.get("/roles", listStaffRoles);

router.get("/:kind", listPeople);
router.get("/:kind/:id", getPerson);
router.post("/:kind", createPerson);
router.put("/:kind/:id", updatePerson);
router.delete("/:kind/:id", deletePerson);

module.exports = router;