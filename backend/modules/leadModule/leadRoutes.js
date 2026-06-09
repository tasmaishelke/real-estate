import express from "express";
import multer from "multer";
import {
  analyzeLeads,
  getLeadByPhone,
  getLeadSummary,
} from "./leadController.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
});

router.post("/analyze", upload.single("file"), analyzeLeads);
router.get("/lead/:phone", getLeadByPhone);
router.get("/leadSummary", getLeadSummary);

export default router;
