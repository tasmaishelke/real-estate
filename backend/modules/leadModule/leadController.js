import {
  writeAnalyzedData,
  readAnalyzedData,
  standardizePhone,
  isValidPhone,
  isValidEmail,
  generateSummary,
} from "./leadUtils.js";

const processLeads = (rawLeads) => {
  const validLeads = [];
  const seenPhones = new Set();

  for (const lead of rawLeads) {
    const phone = standardizePhone(lead.phone);

    const email = lead.email?.trim()?.toLowerCase();

    const propertyType = lead.property_type?.trim()?.toLowerCase() || "";

    const preferredPropertyType =
      lead.preferred_property_type?.trim()?.toLowerCase() || "";

    const budget = Number(lead.budget);

    const validPropertyTypes = ["sale", "rental"];

    if (
      !isValidPhone(phone) ||
      !isValidEmail(email) ||
      !validPropertyTypes.includes(propertyType) ||
      !Number.isFinite(budget) ||
      budget <= 0
    ) {
      continue;
    }

    const cleanedLead = {
      ...lead,
      name: lead.name?.trim() || "",
      phone,
      email,
      property_type: propertyType,
      preferred_property_type: preferredPropertyType,
      budget,
      location: lead.location?.trim() || "",
      inquiry_notes: lead.inquiry_notes?.trim() || "",
      isDuplicate: seenPhones.has(phone),
    };

    seenPhones.add(phone);

    validLeads.push(cleanedLead);
  }

  const summary = generateSummary(validLeads);

  return {
    generatedAt: new Date().toISOString(),
    summary,
    leads: validLeads,
  };
};

export const analyzeLeads = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "JSON file is required",
      });
    }

    const rawLeads = JSON.parse(req.file.buffer.toString("utf8"));

    if (!Array.isArray(rawLeads)) {
      return res.status(400).json({
        success: false,
        message: "Uploaded JSON must contain an array",
      });
    }

    const analyzedData = processLeads(rawLeads);

    writeAnalyzedData(analyzedData);

    return res.status(200).json({
      success: true,
      message: "File uploaded and analyzed successfully",
      data: analyzedData,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getLeadByPhone = async (req, res) => {
  try {
    const { phone } = req.params;
    const analyzedData = readAnalyzedData();

    const standardizedPhone = standardizePhone(phone);

    const leads = analyzedData.leads.filter(
      (lead) => lead.phone === standardizedPhone,
    );

    if (!leads.length) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    const saleInquiries = leads.filter(
      (lead) => lead.property_type === "sale",
    ).length;

    const rentalInquiries = leads.filter(
      (lead) => lead.property_type === "rental",
    ).length;

    return res.status(200).json({
      success: true,
      phone: standardizedPhone,
      leadCount: leads.length,
      saleInquiries,
      rentalInquiries,
      leads,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

export const getLeadSummary = async (req, res) => {
  try {
    const analyzedData = readAnalyzedData();

    return res.status(200).json({
      success: true,
      summary: analyzedData.summary,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};
