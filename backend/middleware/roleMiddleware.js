const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                message: "Pengguna belum terautentikasi."
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Akses ditolak. Role kamu tidak memiliki izin."
            });
        }

        next();
    };
};

module.exports = roleMiddleware;