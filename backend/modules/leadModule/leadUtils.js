import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, "../../data");

const ANALYZED_DATA_PATH = path.join(DATA_DIR, "analyzed_data.json");

export const writeAnalyzedData = (data) => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {
      recursive: true,
    });
  }

  fs.writeFileSync(ANALYZED_DATA_PATH, JSON.stringify(data, null, 2));
};

export const readAnalyzedData = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {
      recursive: true,
    });
  }

  if (!fs.existsSync(ANALYZED_DATA_PATH)) {
    return {
      generatedAt: null,
      summary: {},
      leads: [],
    };
  }

  return JSON.parse(fs.readFileSync(ANALYZED_DATA_PATH, "utf8"));
};

export const standardizePhone = (phone) => {
  return String(phone).replace(/\D/g, "");
};

export const isValidPhone = (phone) => {
  return /^\d{11,15}$/.test(phone);
};

export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const generateSummary = (leads) => {
  const totalLeads = leads.length;
  const uniqueLocations = new Set(
    leads.map((lead) => lead.location.trim().toLowerCase()),
  ).size;
  const saleLeads = leads.filter((lead) => lead.property_type === "sale");
  const rentalLeads = leads.filter((lead) => lead.property_type === "rental");

  const avgSaleBudget =
    saleLeads.length > 0
      ? saleLeads.reduce((sum, lead) => sum + Number(lead.budget), 0) /
        saleLeads.length
      : 0;

  const avgRentalBudget =
    rentalLeads.length > 0
      ? rentalLeads.reduce((sum, lead) => sum + Number(lead.budget), 0) /
        rentalLeads.length
      : 0;

  const uniqueDates = new Set(leads.map((lead) => lead.contact_date));

  const avgInquiryRate =
    uniqueDates.size > 0
      ? Number((totalLeads / uniqueDates.size).toFixed(2))
      : 0;

  return {
    totalLeads,
    uniqueLocations,
    avgSaleBudget: Number(avgSaleBudget.toFixed(2)),
    avgRentalBudget: Number(avgRentalBudget.toFixed(2)),
    avgInquiryRate,
  };
};
