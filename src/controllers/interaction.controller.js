const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const toggleLike = async (req, res) => {
  const { requestId } = req.params;
  const userId = req.user.id;

  const result = await prisma.$transaction(async (tx) => {
    const existingLike = await tx.like.findUnique({
      where: {
        userId_maintenanceRequestId: {
          userId,
          maintenanceRequestId: requestId,
        },
      },
    });

    if (existingLike) {
      await tx.like.delete({
        where: { id: existingLike.id },
      });
      return { action: 'unliked', liked: false };
    } else {
      await tx.like.create({
        data: {
          userId,
          maintenanceRequestId: requestId,
        },
      });
      return { action: 'liked', liked: true };
    }
  });

  const likeCount = await prisma.like.count({
    where: { maintenanceRequestId: requestId },
  });

  res.json({
    success: true,
    data: { ...result, count: likeCount },
  });
};

const toggleFollow = async (req, res) => {
  const { userId } = req.params;
  const followerId = req.user.id;

  if (userId === followerId) {
    return res.status(400).json({
      success: false,
      message: 'You cannot follow yourself',
    });
  }

  const result = await prisma.$transaction(async (tx) => {
    const existingFollow = await tx.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId: userId,
        },
      },
    });

    if (existingFollow) {
      await tx.follow.delete({
        where: { id: existingFollow.id },
      });
      return { action: 'unfollowed', isFollowing: false };
    } else {
      await tx.follow.create({
        data: {
          followerId,
          followingId: userId,
        },
      });
      return { action: 'followed', isFollowing: true };
    }
  });

  const followersCount = await prisma.follow.count({
    where: { followingId: userId },
  });

  res.json({
    success: true,
    data: { ...result, followersCount },
  });
};

module.exports = { toggleLike, toggleFollow };