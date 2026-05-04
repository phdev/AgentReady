const { createWidget } = require("@fictional/widgetkit");

module.exports = createWidget({
  type: "weather",
  title: "Local Weather",
  units: "fahrenheit",
  refreshMinutes: 30
});
