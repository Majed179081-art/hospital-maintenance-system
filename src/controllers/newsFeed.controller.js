const prisma = require('../prisma');

const getNewsFeed = async (req, res) => {
  const userId = req.user.id;
  const { cursor, limit = 10 } = req.query;

  const following = await prisma.follow.findMany({
    where: { followerId: userId },
    select: { followingId: true },
  });

  const followingIds = following.map((f) => f.followingId);

  if (followingIds.length === 0) {
    return res.json({ data: [], nextCursor: null });
  }

  const query = {
    where: {
      reportedBy: { in: followingIds },
      ...(cursor && { createdAt: { lt: new Date(cursor) } }),
    },
    include: {
      equipment: true,
      reporter: { select: { id: true, name: true } },
      comments: { include: { user: { select: { name: true } } } },
    },
    orderBy: { createdAt: 'desc' },
    take: parseInt(limit),
  };

  const requests = await prisma.maintenanceRequest.findMany(query);
  const nextCursor = requests.length > 0 ? requests[requests.length - 1].createdAt : null;

  res.json({
    success: true,
    data: requests,
    nextCursor,
  });
};

module.exports = { getNewsFeed };