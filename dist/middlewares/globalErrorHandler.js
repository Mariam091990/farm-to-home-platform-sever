const globalErrorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode ?? 500;
    res.status(statusCode).json({
        success: false,
        message: "Internal Server Error"
    });
};
export default globalErrorHandler;
//# sourceMappingURL=globalErrorHandler.js.map