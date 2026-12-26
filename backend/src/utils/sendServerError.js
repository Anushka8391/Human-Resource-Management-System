// Log the details on the server; never send internal error messages to clients.
const sendServerError = (res, message, error) => {
  console.error(message, error);
  return res.status(500).json({ message });
};

module.exports = { sendServerError };
