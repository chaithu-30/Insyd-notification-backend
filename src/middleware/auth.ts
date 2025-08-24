import { NextFunction, Response, Request } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

type AuthRequest = Request & { userId: string };

const auth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.header("Authorization").replace("Bearer ", "");
    // const token = req.cookies["token"];
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as JwtPayload;
    req.userId = decoded["userId"];
    next();
  } catch (error) {
    res.status(401).json({ error: "Please authenticate" });
  }
};

export default auth;
