import jwt from "jsonwebtoken";

export const authRequired = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, email }
    return next();
  } catch (e) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};
