const express = require("express");
const app = express();
const path = require("path");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Serve static files with caching (optional)
app.use(express.static(path.join(__dirname, "public"), { maxAge: "1d" }));

app.use(express.urlencoded({ extended: true }));

app.locals.siteTitle = "Connor’s Pizza Delivery Tracker";

const deliveryHistory = [
  { date: "2025-09-14", deliveries: 7, tips: 35 },
  { date: "2025-09-15", deliveries: 9, tips: 50 },
  { date: "2025-09-16", deliveries: 8, tips: 42 },
  { date: "2025-09-17", deliveries: 10, tips: 60 }
];

let sessionDeliveries = 0;

app.use((req, res, next) => {
  res.locals.sessionDeliveries = sessionDeliveries;
  next();
});

// Routes
app.get("/", (req, res) => {
  res.render("home", { pageTitle: "Home", activePage: "home" });
});

app.get("/history", (req, res) => {
  res.render("history", { pageTitle: "Delivery History", activePage: "history", history: deliveryHistory });
});

app.get("/add", (req, res) => {
  res.render("add", { pageTitle: "Add Delivery", activePage: "add" });
});

app.post("/add", (req, res) => {
  const newDelivery = {
    date: new Date().toISOString().split("T")[0],
    deliveries: parseInt(req.body.deliveries),
    tips: parseFloat(req.body.tips)
  };
  deliveryHistory.push(newDelivery);
  sessionDeliveries += newDelivery.deliveries;
  res.render("add-confirm", { pageTitle: "Delivery Logged", delivery: newDelivery, activePage: "add" });
});

const calculateAverageTip = (req, res, next) => {
  if (deliveryHistory.length === 0) res.locals.averageTip = 0;
  else res.locals.averageTip = (
    deliveryHistory.reduce((sum, d) => sum + d.tips, 0) / deliveryHistory.length
  ).toFixed(2);
  next();
};

app.get("/stats", calculateAverageTip, (req, res) => {
  res.render("stats", { pageTitle: "Delivery Stats", activePage: "stats", history: deliveryHistory });
});

app.get("/about", (req, res) => {
  res.render("about", { pageTitle: "About This App", activePage: "about" });
});

app.get("/trigger-500", (req, res, next) => {
  next(new Error("Intentional test error"));
});

// 404 handler
app.use((req, res) => {
  res.status(404).render("404", {
    pageTitle: "Not Found",
    url: req.originalUrl,
    activePage: ""
  });
});

// 500 handler
app.use((err, req, res, next) => {
  const isProd = process.env.NODE_ENV === "production";
  const status = err.status || 500;

  console.error(`[ERROR] ${status} ${req.method} ${req.url}`, err.message);

  res.status(status).render("500", {
    pageTitle: "Server Error",
    message: isProd ? "Something went wrong." : (err.message || "Error"),
    stack: isProd ? null : err.stack,
    activePage: ""
  });
});

// Use host port if provided, otherwise default to 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
