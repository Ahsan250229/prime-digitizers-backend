const express = require("express");
const {
  getAllServices,
  createService,
  updateService,
  deleteService
} = require("../controllers/serviceController");

const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", getAllServices);

router.post("/", authenticateUser, authorizeRoles("admin"), createService);

router.put("/:id", authenticateUser, authorizeRoles("admin"), updateService);

router.delete("/:id", authenticateUser, authorizeRoles("admin"), deleteService);

module.exports = router;