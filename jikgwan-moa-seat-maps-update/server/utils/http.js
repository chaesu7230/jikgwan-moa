export const fail = (res, code, message) => res.status(code).json({ success: false, message });
