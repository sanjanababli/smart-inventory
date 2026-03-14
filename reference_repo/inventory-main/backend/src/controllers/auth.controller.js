import { HTTP_STATUS } from "../constants/httpStatus.js";
import { ApiError } from "../utils/ApiError.js";
import { registerUser, loginUser } from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/User.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Name, email, and password are required");
  }

  const result = await registerUser({ ...req.body, role: "owner" });
  res.status(HTTP_STATUS.CREATED).json(result);
});

export const registerStaff = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Name, email, and password are required");
  }

  // Set role to staff and link to current owner
  const result = await registerUser({
    ...req.body,
    role: "staff",
    ownerId: req.user.id
  });

  res.status(HTTP_STATUS.CREATED).json(result);
});

export const deregisterStaff = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Staff email is required");
  }

  const staff = await User.findOne({ email, role: "staff" });

  if (!staff) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Staff member not found");
  }

  // Security: Owners can only deregister staff registered under them
  if (req.user.role === "owner" && staff.ownerId?.toString() !== req.user.id.toString()) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, "You are not authorized to deregister this staff member");
  }

  await User.deleteOne({ _id: staff._id });

  res.status(HTTP_STATUS.OK).json({
    message: "Staff member deregistered successfully"
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Email and password are required");
  }

  const result = await loginUser(req.body);
  res.status(HTTP_STATUS.OK).json(result);
});
