const express = require("express");
const crypto = require("crypto");
const bodyParser = require("body-parser");
const path = require("path");
const axios = require("axios");

const app = express();
const PORT = 3000;

// Hard-coded credentials for a test environment
// In a production environment, use environment variables
const VERIFY_TOKEN = "1234567"; // ✅ Make sure this matches the token you set in Facebook's webhook setup.
const APP_SECRET = "e238bebfa76d34a5dc625ad0059239aa"; // ✅ This must be your App's secret key from the Basic Settings page.
const PAGE_ACCESS_TOKEN = "EAAQIfS1cfB8BPYuuqAZAPI7RHK0OCQHpKyONRF9MmAnHKnNjWxABQ6qZAZC8Ahn5kRHZCNA2jfi9WRR2iGxyFJ85IRR6QJhgnaQP5zf4yeuqKAkBUS99PkPpIhk0ZCndLO0I4R8aT7ZA9Qrm7Tc0i0RkAYra3rLVbJEAyKJZAY8tZBshvXmqoUTfXNnLJvOpvxZBljMxxI5v2j1by9sJsu5g3CXHk3ZB5TVUtbP1XOGDRYEr1zkNRYnm04cZBSsVf8ZD "; // ⚠️ This placeholder must be replaced with a long-lived Page Access Token. The User Access Token you had here will not work.

// In-memory store (for demonstration)
const leadsStore = [];

// Middleware to parse JSON and make the raw body available for signature validation
// This is critical for webhook security. DO NOT CHANGE this part.
app.use(
bodyParser.json({
 verify: (req, res, buf) => {
req.rawBody = buf;
 }, })
);

// ====================
// Facebook Webhooks
// ====================

// Webhook verification (GET) - Correctly validates the webhook URL
app.get("/webhook", (req, res) => {
const mode = req.query["hub.mode"];
const token = req.query["hub.verify_token"]; const challenge = req.query["hub.challenge"];
 if (mode === "subscribe" && token === VERIFY_TOKEN) {
 console.log("✅ Webhook verified successfully!");
return res.status(200).send(challenge);
} else {
 console.log("❌ Webhook verification failed.");
 return res.sendStatus(403);
 }
});

// Webhook event notification (POST) - Correctly handles and validates signed requests
app.post("/webhook", async (req, res) => {
const signature = req.headers["x-hub-signature-256"];

// Log incoming webhook body for debugging
 console.log("📥 Incoming webhook body:", JSON.stringify(req.body, null, 2));

 // Signature validation - This is where the "Signature not found" error originates
 if (!signature) {
 console.error("❌ Signature not found. Request rejected.");
 return res.status(403).send("Signature not found");
 }

const [algorithm, signatureHash] = signature.split("=");
const expectedHash = crypto.createHmac(algorithm, APP_SECRET)
.update(req.rawBody)
.digest("hex");

// Log the hashes for cross-checking
console.log("--- Signature Check ---");
console.log(`Expected Hash: ${expectedHash}`);
console.log(`Received Hash: ${signatureHash}`);
 console.log("-----------------------");
if (signatureHash !== expectedHash) {
console.error("❌ Invalid signature. Request rejected.");
return res.status(403).send("Invalid signature");
 }

console.log("✅ Webhook signature validated.");

 const body = req.body;
if (body.object === "page" && body.entry) {
 const fetchPromises = body.entry.flatMap((entry) =>
entry.changes ? entry.changes
.filter((change) => change.field === "leadgen")
 .map((change) => {
 const leadgenId = change.value.leadgen_id;
console.log(`📩 New leadgen ID received: ${leadgenId}`); // Corrected template literal
return fetchLeadData(leadgenId); // The function call must be returned
})
: []
);

try {
await Promise.all(fetchPromises);
 console.log("🎉 All lead data fetches completed successfully.");
 } catch (error) {
console.error("❌ An error occurred while fetching lead data:", error);
}
 }

 res.status(200).send("EVENT_RECEIVED");
});

// ====================
// Helpers
// ====================

// Fetch lead data from FB Graph API - The part that uses the PAGE_ACCESS_TOKEN
async function fetchLeadData(leadgenId) {
const url = `https://graph.facebook.com/v23.0/${leadgenId}/?access_token=${PAGE_ACCESS_TOKEN}`;
 try {
   const response = await axios.get(url);
   const leadData = response.data;
   console.log("✅ Lead data fetched:", leadData);

   leadsStore.push(leadData);
   } catch (error) {
 console.error(
 "❌ Failed to fetch lead data:",
error.response?.data?.error?.message || error.message
 );
 throw error;
 }
}

// ... rest of the code is unchanged and correct ...
app.get("/api/leads", (req, res) => {
 res.json(leadsStore);
});

if (process.env.NODE_ENV === "production") {
   app.use(express.static(path.join(__dirname, "build")));
app.get("*", (req, res) => {
 res.sendFile(path.join(__dirname, "build", "index.html"));
 });
} else {
app.get("*", (req, res) => {
res.send(
"⚡ Running in development mode. Start React with `npm start`."
);
 });
}

app.listen(PORT, () => {
console.log(`🚀 Server running on port ${PORT} (${
process.env.NODE_ENV || "development"
})`
 );
});
