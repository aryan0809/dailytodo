module.exports = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (!userId || userId.length < 8) return res.status(400).json({ error: 'Missing x-user-id header' });
  req.userId = userId;
  next();
};
