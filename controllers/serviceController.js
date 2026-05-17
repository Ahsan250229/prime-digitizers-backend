const pool = require("../config/db");

const getAllServices = async (req, res) => {
  try {
    const [services] = await pool.query("SELECT * FROM services ORDER BY id DESC");

    return res.status(200).json({
      success: true,
      message: "Services fetched successfully.",
      data: services
    });
  } catch (error) {
    console.error("Get services error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching services."
    });
  }
};

const createService = async (req, res) => {
  try {
    const { service_name, description, base_price, estimated_delivery } = req.body;

    if (!service_name || !description || !base_price || !estimated_delivery) {
      return res.status(400).json({
        success: false,
        message: "Service name, description, base price, and estimated delivery are required."
      });
    }

    const [result] = await pool.query(
      "INSERT INTO services (service_name, description, base_price, estimated_delivery) VALUES (?, ?, ?, ?)",
      [service_name, description, base_price, estimated_delivery]
    );

    return res.status(201).json({
      success: true,
      message: "Service created successfully.",
      data: {
        id: result.insertId,
        service_name,
        description,
        base_price,
        estimated_delivery
      }
    });
  } catch (error) {
    console.error("Create service error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating service."
    });
  }
};

const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_name, description, base_price, estimated_delivery } = req.body;

    if (!service_name || !description || !base_price || !estimated_delivery) {
      return res.status(400).json({
        success: false,
        message: "All service fields are required."
      });
    }

    const [result] = await pool.query(
      `UPDATE services 
       SET service_name = ?, description = ?, base_price = ?, estimated_delivery = ?
       WHERE id = ?`,
      [service_name, description, base_price, estimated_delivery, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Service not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service updated successfully."
    });
  } catch (error) {
    console.error("Update service error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating service."
    });
  }
};

const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query("DELETE FROM services WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Service not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully."
    });
  } catch (error) {
    console.error("Delete service error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting service."
    });
  }
};

module.exports = {
  getAllServices,
  createService,
  updateService,
  deleteService
};