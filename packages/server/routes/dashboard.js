const express = require('express');
const { protect, authorizeRoles } = require('../middleware/auth');
const User = require('../models/User');
const { EcoPointTransaction } = require('../models/EcoPointTransaction');
const { Submission } = require('../models/Submission');
const { ChallengeInstance } = require('../models/ChallengeInstance');
const { Task } = require('../models/Task');
const { TaskProgress } = require('../models/TaskProgress');

const router = express.Router();

/**
 * @route GET /api/v1/dashboard/student
 * @desc Get student dashboard data
 * @access Private (Student)
 */
router.get(
  '/student',
  protect,
  authorizeRoles('student'),
  async (req, res, next) => {
    try {
      const userId = req.user._id;

      // Get user's eco-points
      const ecoPointTransactions = await EcoPointTransaction.find({
        userId,
      }).sort({
        createdAt: -1,
      });
      const totalEcoPoints = ecoPointTransactions.reduce(
        (sum, transaction) => sum + (transaction.points || 0),
        0
      );

      // Get user's active challenges (available challenges for the user's school)
      const now = new Date();
      const userSchoolId = req.user.schoolId;
      const activeChallenges = await ChallengeInstance.find({
        schoolId: userSchoolId,
        startAt: { $lte: now },
        endAt: { $gte: now },
      })
        .populate('templateId', 'title description category points')
        .limit(5)
        .sort({ createdAt: -1 });

      // Get user's submissions
      const submissions = await Submission.find({ userId })
        .populate({
          path: 'challengeId',
          populate: { path: 'templateId', select: 'title category points' },
        })
        .sort({ createdAt: -1 })
        .limit(10);

      // Get recent eco-point history
      const recentTransactions = ecoPointTransactions.slice(0, 10);

      // Get user's XP and level information
      const user = await User.findById(userId).select(
        'xp level currentStreak longestStreak'
      );
      const xpForNextLevel = user.getXPForNextLevel();

      // Get task progress information
      const taskProgress = await TaskProgress.findByStudent(userId);
      const taskStats = {
        inProgress: taskProgress.filter(p => p.status === 'in-progress').length,
        completed: taskProgress.filter(p => p.status === 'completed').length,
        total: taskProgress.length,
      };

      // Get recent task completions for activity
      const recentCompletions = await TaskProgress.find({
        studentId: userId,
        status: 'completed',
      })
        .populate('taskId', 'title points')
        .sort({ completedAt: -1 })
        .limit(5);

      res.json({
        success: true,
        data: {
          ecoPoints: {
            total: totalEcoPoints,
            recent: recentTransactions,
          },
          challenges: {
            active: activeChallenges,
            count: activeChallenges.length,
          },
          submissions: {
            recent: submissions,
            count: submissions.length,
            pending: submissions.filter(s => s.status === 'pending').length,
            approved: submissions.filter(s => s.status === 'approved').length,
            rejected: submissions.filter(s => s.status === 'rejected').length,
          },
          gamification: {
            xp: user.xp,
            level: user.level,
            xpForNextLevel,
            currentStreak: user.currentStreak,
            longestStreak: user.longestStreak,
          },
          tasks: {
            progress: taskStats,
            recentCompletions,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/dashboard/teacher
 * @desc Get teacher dashboard data
 * @access Private (Teacher/Admin)
 */
router.get(
  '/teacher',
  protect,
  authorizeRoles('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const teacherSchoolId = req.user.schoolId;

      // Get all students in the same school with their eco-points
      let studentsQuery = {};
      if (teacherSchoolId) {
        studentsQuery.schoolId = teacherSchoolId;
      }
      studentsQuery.role = 'student';
      studentsQuery.isActive = true;

      const students = await User.find(studentsQuery)
        .select('name email createdAt')
        .sort({ name: 1 });

      // Get eco-points for each student
      const studentsWithPoints = await Promise.all(
        students.map(async student => {
          const transactions = await EcoPointTransaction.find({
            userId: student._id,
          });
          const totalPoints = transactions.reduce(
            (sum, t) => sum + (t.points || 0),
            0
          );

          return {
            id: student._id,
            name: student.name,
            email: student.email,
            ecoPoints: totalPoints,
            joinedAt: student.createdAt,
          };
        })
      );

      // Sort by eco-points descending
      studentsWithPoints.sort((a, b) => b.ecoPoints - a.ecoPoints);

      // Get submissions pending review
      let pendingSubmissionsQuery = { status: 'pending' };

      // If teacher has a school, only show submissions from students in the same school
      if (teacherSchoolId) {
        const schoolStudentIds = students.map(s => s._id);
        pendingSubmissionsQuery.userId = { $in: schoolStudentIds };
      }

      const pendingSubmissions = await Submission.find(pendingSubmissionsQuery)
        .populate('userId', 'name email')
        .populate({
          path: 'challengeId',
          populate: { path: 'templateId', select: 'title category points' },
        })
        .sort({ createdAt: -1 })
        .limit(20);

      // Get recent activity stats
      const totalSubmissions = await Submission.countDocuments(
        teacherSchoolId ? { userId: { $in: students.map(s => s._id) } } : {}
      );

      // Get teacher's tasks with acceptance counts
      const teacherId = req.user._id;
      const teacherTasks = await Task.find({ assignedBy: teacherId })
        .populate('assignedBy', 'name email')
        .sort({ createdAt: -1 });

      const tasksWithCounts = teacherTasks.map(task => {
        const taskObj = task.toObject();
        taskObj.acceptedCount = task.acceptedBy.length;
        taskObj.declinedCount = task.declinedBy.length;
        return taskObj;
      });

      res.json({
        success: true,
        data: {
          students: {
            list: studentsWithPoints,
            count: studentsWithPoints.length,
          },
          submissions: {
            pending: pendingSubmissions,
            pendingCount: pendingSubmissions.length,
            totalCount: totalSubmissions,
          },
          tasks: {
            list: tasksWithCounts,
            count: tasksWithCounts.length,
            totalAcceptances: tasksWithCounts.reduce(
              (sum, task) => sum + task.acceptedCount,
              0
            ),
          },
          school: {
            id: teacherSchoolId,
            hasSchool: !!teacherSchoolId,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/dashboard/stats
 * @desc Get general dashboard statistics
 * @access Private (All authenticated users)
 */
router.get('/stats', protect, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    // Common stats for all users
    const userEcoPoints = await EcoPointTransaction.find({ userId });
    const totalUserPoints = userEcoPoints.reduce(
      (sum, t) => sum + (t.points || 0),
      0
    );

    let stats = {
      userPoints: totalUserPoints,
      userSubmissions: await Submission.countDocuments({ userId }),
    };

    // Role-specific stats
    if (userRole === 'teacher' || userRole === 'admin') {
      const schoolStudents = await User.find({
        schoolId: req.user.schoolId,
        role: 'student',
        isActive: true,
      });

      stats.schoolStats = {
        totalStudents: schoolStudents.length,
        pendingReviews: await Submission.countDocuments({
          userId: { $in: schoolStudents.map(s => s._id) },
          status: 'pending',
        }),
      };
    }

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
