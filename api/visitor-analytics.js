import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
let cached = globalThis.__chaiMongo;
if (!cached) {
  cached = globalThis.__chaiMongo = { conn: null, promise: null };
}

async function connectDb() {
  if (!MONGODB_URI) throw new Error("MONGODB_URI is not configured");
  if (cached.conn) return cached.conn;
  if (!cached.promise) cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  cached.conn = await cached.promise;
  return cached.conn;
}

const VisitSchema = new mongoose.Schema({
  ipAddress: { type: String, required: true },
  country: String,
  countryCode: String,
  region: String,
  city: String,
  isp: String,
  organization: String,
  asn: String,
  timezone: String,
  latitude: Number,
  longitude: Number,
  vpn: Boolean,
  proxy: Boolean,
  tor: Boolean,
  hosting: Boolean,
  userAgent: String,
  visitedAt: { type: Date, default: Date.now }
}, { versionKey: false });
VisitSchema.index({ ipAddress: 1, visitedAt: -1 });

const Visit = mongoose.models.ChaiCultureVisit || mongoose.model("ChaiCultureVisit", VisitSchema);

function getIp(req) {
  // Vercel supplies x-forwarded-for. Use the first address as the client address.
  const forwarded = req.headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : (forwarded || req.socket?.remoteAddress || "");
  return String(raw).split(",")[0].trim().replace(/^::ffff:/, "") || "unknown";
}

async function lookupIp(ip) {
  if (!ip || ip === "unknown" || ip === "127.0.0.1" || ip === "::1" ||
      ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("172.16.")) return {};
  try {
    const response = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?security=1`);
    if (!response.ok) return {};
    const data = await response.json();
    if (!data.success) return {};
    return {
      country: data.country,
      countryCode: data.country_code,
      region: data.region,
      city: data.city,
      isp: data.connection?.isp,
      organization: data.connection?.org,
      asn: data.connection?.asn ? String(data.connection.asn) : undefined,
      timezone: data.timezone?.id,
      latitude: typeof data.latitude === "number" ? data.latitude : undefined,
      longitude: typeof data.longitude === "number" ? data.longitude : undefined,
      vpn: data.security?.vpn,
      proxy: data.security?.proxy,
      tor: data.security?.tor,
      hosting: data.security?.hosting
    };
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  if (req.method === "POST") {
    if (req.body?.consent !== true) return res.status(400).json({ error: "Explicit consent is required." });
    try {
      const ipAddress = getIp(req);
      await connectDb();
      // Rate limit: one record per IP per hour, so the endpoint can't be used to flood the database.
      const since = new Date(Date.now() - 60 * 60 * 1000);
      if (await Visit.exists({ ipAddress, visitedAt: { $gte: since } })) {
        return res.status(200).json({ ok: true, duplicate: true });
      }
      const intel = await lookupIp(ipAddress);
      await Visit.create({
        ipAddress,
        userAgent: req.headers["user-agent"] || "",
        ...intel
      });
      return res.status(201).json({ ok: true });
    } catch (error) {
      console.error("Visitor analytics error:", error.message);
      return res.status(500).json({ error: "Could not save visitor analytics." });
    }
  }

  if (req.method === "GET") {
    const token = process.env.ANALYTICS_ADMIN_TOKEN;
    const supplied = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token || supplied !== token) return res.status(401).json({ error: "Unauthorized" });
    try {
      await connectDb();
      const visits = await Visit.find({}).sort({ visitedAt: -1 }).limit(500).lean();
      return res.status(200).json({ count: visits.length, visits });
    } catch (error) {
      console.error("Visitor analytics read error:", error.message);
      return res.status(500).json({ error: "Could not retrieve analytics." });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed" });
}
