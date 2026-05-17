const pool = require("../config/db");

const createRequest = async (req, res) => {
  try {
    const {
      service_id,
      project_title,
      description,
      deadline,
      budget,
      reference_note
    } = req.body;

    if (!service_id || !project_title || !description || !deadline || !budget) {
      return res.status(400).json({
        success: false,
        message: "Service, project title, description, deadline, and budget are required."
      });
    }

    const [result] = await pool.query(
      `INSERT INTO design_requests 
       (user_id, service_id, project_title, description, deadline, budget, reference_note, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        service_id,
        project_title,
        description,
        deadline,
        budget,
        reference_note || "",
        "Pending"
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Design request submitted successfully.",
      data: {
        id: result.insertId,
        status: "Pending"
      }
    });
  } catch (error) {
    console.error("Create request error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while submitting design request."
    });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const [requests] = await pool.query(
      `SELECT 
        dr.id,
        dr.project_title,
        dr.description,
        dr.deadline,
        dr.budget,
        dr.reference_note,
        dr.status,
        dr.created_at,
        s.service_name
       FROM design_requests dr
       INNER JOIN services s ON dr.service_id = s.id
       WHERE dr.user_id = ?
       ORDER BY dr.id DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      message: "Client requests fetched successfully.",
      data: requests
    });
  } catch (error) {
    console.error("Get my requests error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching client requests."
    });
  }
};

const getAllRequests = async (req, res) => {
  try {
    const [requests] = await pool.query(
      `SELECT 
        dr.id,
        dr.project_title,
        dr.description,
        dr.deadline,
        dr.budget,
        dr.reference_note,
        dr.status,
        dr.created_at,
        u.full_name,
        u.email,
        s.service_name
       FROM design_requests dr
       INNER JOIN users u ON dr.user_id = u.id
       INNER JOIN services s ON dr.service_id = s.id
       ORDER BY dr.id DESC`
    );

    return res.status(200).json({
      success: true,
      message: "All design requests fetched successfully.",
      data: requests
    });
  } catch (error) {
    console.error("Get all requests error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching all requests."
    });
  }
};

const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    const [requests] = await pool.query(
      `SELECT 
        dr.*,
        u.full_name,
        u.email,
        s.service_name
       FROM design_requests dr
       INNER JOIN users u ON dr.user_id = u.id
       INNER JOIN services s ON dr.service_id = s.id
       WHERE dr.id = ?`,
      [id]
    );

    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Design request not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Design request fetched successfully.",
      data: requests[0]
    });
  } catch (error) {
    console.error("Get request by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching request details."
    });
  }
};

const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["Pending", "In Progress", "Completed", "Rejected"];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Valid status is required: Pending, In Progress, Completed, or Rejected."
      });
    }

    const [result] = await pool.query(
      "UPDATE design_requests SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Design request not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Request status updated successfully."
    });
  } catch (error) {
    console.error("Update request status error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating request status."
    });
  }
};

const deleteRequest = async (req, res) => {
  try {
    const { id } = req.params;

    let query = "DELETE FROM design_requests WHERE id = ?";
    let params = [id];

    if (req.user.role === "client") {
      query = "DELETE FROM design_requests WHERE id = ? AND user_id = ?";
      params = [id, req.user.id];
    }

    const [result] = await pool.query(query, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Design request not found or access denied."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Design request deleted successfully."
    });
  } catch (error) {
    console.error("Delete request error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting request."
    });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequestStatus,
  deleteRequest
};