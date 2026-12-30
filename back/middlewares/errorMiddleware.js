// Express calls this middleware when a controller throws an error.
// It is recognised by its 4 parameters (err, req, res, next).
const errorHandler = (err, req, res, next) => {
  // Mongoose: a schema rule was not respected
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  // Mongoose: the id in the URL is not a valid ObjectId
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID or value format" });
  }
  // MongoDB: a "unique" field already exists
  if (err.code === 11000) {
    return res.status(409).json({ message: "This record already exists" });
  }
  // Errors that already carry an HTTP status (example: malformed JSON body)
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }

  console.error(err);
  res.status(500).json({ message: "Internal server error" });
};

module.exports = errorHandler;
