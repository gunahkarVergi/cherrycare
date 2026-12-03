import { createApplication, updateApplication, getApplicationsByUser, getAllApplications as getApplicationsOfAllUsers } from "../models/financingModel.js";
import { createNotification } from "../models/notificationModel.js";
import logger from "../utils/logger.js";

export const submitApplication = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { service_name, reason, payment_plan } = req.body;
    logger.debug("Financing application submission started", { userId: user_id, service_name, payment_plan });

    const application = await createApplication({ user_id, service_name, reason, payment_plan });
    logger.info("Financing application submitted", { applicationId: application.id, userId: user_id, service_name });

    res.status(201).json({ message: "Application submitted", application });
  } catch (err) {
    logger.error("Submit application failed", { userId: req.user?.id, error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    const user_id = req.user.id;
    const applications = await getApplicationsByUser(user_id);
    logger.debug("Fetched user financing applications", { userId: user_id, count: applications.length });
    res.json({ applications });
  } catch (err) {
    logger.error("Get user applications failed", { userId: req.user?.id, error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getAllApplications = async (req, res) => {
  try {
    const applications = await getApplicationsOfAllUsers();
    logger.debug("Fetched all financing applications", { count: applications.length });
    res.json({ applications });
  } catch (err) {
    logger.error("Get all applications failed", { error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await updateApplication(status, id);

    if (result.length === 0) {
      logger.warn("Attempted status update on non-existent financing application", { applicationId: id, status });
      return res.status(404).json({ error: "Application not found" });
    }

    await createNotification({
      user_id: result[0].user_id,
      message: `Your application for "${result[0].service_name}" was ${status}.`,
    });

    logger.info("Financing application status updated and user notified", {
      applicationId: id,
      userId: result[0].user_id,
      newStatus: status,
    });
    res.json({ message: "Status updated", application: result[0] });
  } catch (err) {
    logger.error("Update application status failed", { applicationId: req.params.id, error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
};
