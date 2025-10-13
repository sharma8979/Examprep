// lib/auth.js
export const authorize = (user, allowedRoles = []) => {
  if (!user) {
    return { allowed: false, message: "User not authenticated" };
  }

  if (!allowedRoles.includes(user.role)) {
    return { allowed: false, message: "Access denied: insufficient permissions" };
  }

  return { allowed: true };
};
