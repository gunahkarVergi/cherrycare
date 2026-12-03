import express from "express";
import pool from "../config/db.js";
import logger from "../utils/logger.js";
import {
  getAllUsers,
  changeUserRole,
  getAllApplications,
} from "../controllers/adminController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Only admins can access, this is a test route
router.get("/admin-test", authenticate, authorize("admin"), (req, res) => {
  res.json({ message: "This is admin-only data" });
});

// Only admins can view all users
router.get("/all-users", authenticate, authorize("admin"), getAllUsers);

// Only admins can change roles
router.patch("/change-role/:id", authenticate, authorize("admin"), changeUserRole);

// Only admins can view all applications
router.get("/applications", authenticate, authorize("admin"), getAllApplications);

// Update application status route - WITH AUTH!
router.patch("/applications/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { emitNotification } = req.app.locals;

    const updateRes = await pool.query(
      "UPDATE financing_applications SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [status, id]
    );

    if (updateRes.rowCount === 0) {
      logger.warn("Admin attempted to update non-existent application", { applicationId: id, adminId: req.user.id });
      return res.status(404).json({ error: "Application not found" });
    }

    const appRes = await pool.query(
      "SELECT fa.*, u.first_name, u.last_name FROM financing_applications fa JOIN users u ON fa.user_id = u.id WHERE fa.id = $1",
      [id]
    );
    const updatedApplication = appRes.rows[0];

    const notifRes = await pool.query(
      "INSERT INTO notifications (message, type, is_read, user_id, application_id, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING *",
      [
        `Your application for "${updatedApplication.service_name}" has been ${status}`,
        "application_update",
        false,
        updatedApplication.user_id,
        updatedApplication.id,
      ]
    );

    const savedNotification = notifRes.rows[0];
    emitNotification(updatedApplication.user_id, savedNotification);
    logger.info("Application status updated by admin", { applicationId: id, status, adminId: req.user.id });

    res.json({
      success: true,
      application: updatedApplication,
      notification: savedNotification,
    });
  } catch (error) {
    logger.error("Error updating application status", { error: error.message, applicationId: req.params.id });
    res.status(500).json({ error: "Failed to update application" });
  }
});

// Notify admins when a new application is submitted
router.post("/applications/notify-admins", authenticate, async (req, res) => {
  try {
    const { applicationId } = req.body;
    const { emitToAdmins } = req.app.locals;

    const appRes = await pool.query(
      "SELECT fa.*, u.first_name, u.last_name FROM financing_applications fa JOIN users u ON fa.user_id = u.id WHERE fa.id = $1",
      [applicationId]
    );
    const application = appRes.rows[0];

    const adminNotification = {
      message: `New application submitted: "${application.service_name}" by ${application.first_name} ${application.last_name}`,
      type: "new_application",
      is_read: false,
      application_id: application.id,
    };

    const adminUsersRes = await pool.query("SELECT id FROM users WHERE role = 'admin'");

    for (const admin of adminUsersRes.rows) {
      await pool.query(
        "INSERT INTO notifications (message, type, is_read, user_id, application_id, created_at) VALUES ($1, $2, $3, $4, $5, NOW())",
        [
          adminNotification.message,
          adminNotification.type,
          adminNotification.is_read,
          admin.id,
          adminNotification.application_id,
        ]
      );
    }

    emitToAdmins({
      ...adminNotification,
      created_at: new Date(),
    });

    logger.debug("Admins notified of new financing application", { applicationId, adminCount: adminUsersRes.rowCount });
    res.json({ success: true });
  } catch (error) {
    logger.error("Error notifying admins", { error: error.message });
    res.status(500).json({ error: "Failed to notify admins" });
  }
});

export default router;
