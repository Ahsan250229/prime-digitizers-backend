const express = require("express");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequestStatus,
  deleteRequest
} = require("../controllers/requestController");

const authenticateUser = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/", authenticateUser, authorizeRoles("client", "admin"), createRequest);

router.get("/my", authenticateUser, authorizeRoles("client", "admin"), getMyRequests);

router.get("/", authenticateUser, authorizeRoles("admin"), getAllRequests);

router.get("/:id", authenticateUser, authorizeRoles("client", "admin"), getRequestById);

router.put("/:id/status", authenticateUser, authorizeRoles("admin"), updateRequestStatus);

router.delete("/:id", authenticateUser, authorizeRoles("client", "admin"), deleteRequest);

module.exports = router;